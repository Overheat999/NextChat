import { NextRequest, NextResponse } from "next/server";
import { auth } from "./auth";
import { getServerSideConfig, ServerConfig } from "@/app/config/server";
import {
  ApiPath,
  GEMINI_BASE_URL,
  ModelProvider,
  ServiceProvider,
} from "@/app/constant";
import { prettyObject } from "@/app/utils/format";
import { isModelNotavailableInServer } from "@/app/utils/model";

const ALLOWED_GOOGLE_MODEL_PATH =
  /^\/v1(?:beta)?\/models\/([^/:]+)(?::(streamGenerateContent|generateContent|countTokens))?$/;

export async function handle(
  req: NextRequest,
  { params }: { params: { provider: string; path: string[] } },
) {
  if (req.method === "OPTIONS") {
    return NextResponse.json({ body: "OK" }, { status: 200 });
  }

  const serverConfig = getServerSideConfig();

  const authResult = auth(req, ModelProvider.GeminiPro);
  if (authResult.error) {
    return NextResponse.json(authResult, {
      status: 401,
    });
  }

  let path = `${req.nextUrl.pathname}`.replaceAll(ApiPath.Google, "");
  if (!path.startsWith("/")) {
    path = `/${path}`;
  }

  const modelMatch = path.match(ALLOWED_GOOGLE_MODEL_PATH);
  if (!modelMatch) {
    return NextResponse.json(
      {
        error: true,
        message: "unsupported google api path",
      },
      { status: 403 },
    );
  }

  const modelName = decodeURIComponent(modelMatch[1]);
  if (
    serverConfig.customModels &&
    isModelNotavailableInServer(serverConfig.customModels, modelName, [
      ServiceProvider.Google,
      modelName,
    ])
  ) {
    return NextResponse.json(
      {
        error: true,
        message: `you are not allowed to use ${modelName} model`,
      },
      { status: 403 },
    );
  }

  const bearToken = serverConfig.hideUserApiKey
    ? ""
    : req.headers.get("x-goog-api-key") ||
      req.headers.get("Authorization") ||
      "";
  const token = bearToken.trim().replaceAll("Bearer ", "").trim();
  const apiKey = serverConfig.hideUserApiKey
    ? serverConfig.googleApiKey
    : token || serverConfig.googleApiKey;

  if (!apiKey) {
    return NextResponse.json(
      {
        error: true,
        message: `missing GOOGLE_API_KEY in server env vars`,
      },
      {
        status: 401,
      },
    );
  }

  try {
    return await request(req, apiKey, path, serverConfig);
  } catch (e) {
    console.error("[Google] ", e);
    return NextResponse.json(prettyObject(e));
  }
}

export const GET = handle;
export const POST = handle;

export const runtime = "edge";
export const preferredRegion = [
  "bom1",
  "cle1",
  "cpt1",
  "gru1",
  "hnd1",
  "iad1",
  "icn1",
  "kix1",
  "pdx1",
  "sfo1",
  "sin1",
  "syd1",
];

async function request(
  req: NextRequest,
  apiKey: string,
  path: string,
  serverConfig: ServerConfig,
) {
  const controller = new AbortController();

  let baseUrl = serverConfig.googleUrl || GEMINI_BASE_URL;
  if (!baseUrl.startsWith("http")) {
    baseUrl = `https://${baseUrl}`;
  }
  if (baseUrl.endsWith("/")) {
    baseUrl = baseUrl.slice(0, -1);
  }

  console.log("[Google Proxy]", req.method, path);

  const timeoutId = setTimeout(
    () => {
      controller.abort();
    },
    10 * 60 * 1000,
  );

  const searchParams = new URLSearchParams(req.nextUrl.searchParams);
  searchParams.delete("path");
  searchParams.delete("provider");
  searchParams.delete("key");
  const queryString = searchParams.toString();
  const fetchUrl = `${baseUrl}${path}${queryString ? `?${queryString}` : ""}`;

  const fetchOptions: RequestInit = {
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "x-goog-api-key": apiKey,
    },
    method: req.method,
    body: req.method === "GET" || req.method === "HEAD" ? undefined : req.body,
    // to fix #2485: https://stackoverflow.com/questions/55920957/cloudflare-worker-typeerror-one-time-use-body
    redirect: "manual",
    // @ts-ignore
    duplex: "half",
    signal: controller.signal,
  };

  try {
    const res = await fetch(fetchUrl, fetchOptions);
    // to prevent browser prompt for credentials
    const newHeaders = new Headers(res.headers);
    newHeaders.delete("www-authenticate");
    // to disable nginx buffering
    newHeaders.set("X-Accel-Buffering", "no");

    return new Response(res.body, {
      status: res.status,
      statusText: res.statusText,
      headers: newHeaders,
    });
  } finally {
    clearTimeout(timeoutId);
  }
}
