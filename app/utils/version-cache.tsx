import { getClientConfig } from "@/app/config/client";
import { StoreKey } from "@/app/constant";
import { safeLocalStorage } from "@/app/utils";
import { indexedDBStorage } from "@/app/utils/indexedDB-storage";

export const BUILD_VERSION_STORAGE_KEY = "nextchat-seen-build-version";
const PRESERVED_CACHE_NAMES = new Set(["chatgpt-next-web-file"]);

let hasCheckedBuildVersion = false;

/** Returns a unique identifier for the current deployed build, or null if unavailable. */
export function getCurrentBuildVersion(): string | null {
  const clientConfig = getClientConfig();
  if (clientConfig?.commitHash && clientConfig.commitHash !== "unknown") {
    return clientConfig.commitHash;
  }
  if (clientConfig?.commitDate && clientConfig.commitDate !== "unknown") {
    return clientConfig.commitDate;
  }
  return null;
}

/** Expires cookies scoped to the current origin and its parent domain suffixes. */
export function clearCookies() {
  if (typeof document === "undefined" || !document.cookie) return;
  const hostnameParts = window.location.hostname.split(".");
  for (const cookie of document.cookie.split(";")) {
    const eqPos = cookie.indexOf("=");
    const name = (eqPos > -1 ? cookie.slice(0, eqPos) : cookie).trim();
    if (!name) continue;
    document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
    for (let i = 0; i < hostnameParts.length - 1; i++) {
      const domain = hostnameParts.slice(i).join(".");
      document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=.${domain}`;
    }
  }
}

/** Clears cached config/update state, cookies, and non-media browser caches while keeping chat history and keys. */
export async function clearConfigAndBrowserCaches() {
  const storage = safeLocalStorage();
  const keysToClear = [StoreKey.Config, StoreKey.Update];

  await Promise.all(
    keysToClear.map(async (key) => {
      await indexedDBStorage.removeItem(key);
      storage.removeItem(key);
    }),
  );

  if (typeof sessionStorage !== "undefined") {
    sessionStorage.clear();
  }

  clearCookies();

  if (typeof window !== "undefined" && "caches" in window) {
    const cacheNames = await window.caches.keys();
    await Promise.all(
      cacheNames
        .filter((name) => !PRESERVED_CACHE_NAMES.has(name))
        .map((name) => window.caches.delete(name)),
    );
  }
}

function getUpdatePromptContent(shortVersion: string, lang?: string) {
  const resolvedLang =
    lang ||
    safeLocalStorage().getItem("lang") ||
    (typeof navigator !== "undefined" ? navigator.language : "en");
  if (resolvedLang === "cn" || resolvedLang.toLowerCase().startsWith("zh-cn")) {
    return (
      <div>
        <p style={{ margin: "0 0 8px" }}>
          检测到站点已更新到新版本（<code>{shortVersion}</code>）。
        </p>
        <p style={{ margin: 0 }}>
          建议清理本地配置缓存、浏览器 Cache 与
          Cookie，以加载最新默认设置（会保留您的聊天记录、自定义面具与访问密码）。是否立即清理并刷新页面？
        </p>
      </div>
    );
  }
  if (
    resolvedLang === "tw" ||
    resolvedLang.toLowerCase().startsWith("zh-tw") ||
    resolvedLang.toLowerCase().startsWith("zh-hk")
  ) {
    return (
      <div>
        <p style={{ margin: "0 0 8px" }}>
          偵測到站點已更新至新版本（<code>{shortVersion}</code>）。
        </p>
        <p style={{ margin: 0 }}>
          建議清理本地設定快取、瀏覽器 Cache 與
          Cookie，以套用最新預設配置（將保留您的聊天紀錄、自訂面具與存取密碼）。是否立即清理並重新整理？
        </p>
      </div>
    );
  }
  return (
    <div>
      <p style={{ margin: "0 0 8px" }}>
        A new version (<code>{shortVersion}</code>) has been deployed.
      </p>
      <p style={{ margin: 0 }}>
        Clear local config cache, browser Cache, and Cookies to apply the latest
        defaults? Your chat history, custom masks, and access code will be kept.
      </p>
    </div>
  );
}

/** Prompts once per deployed build version to clear stale config cache, browser caches, and cookies. */
export async function checkVersionAndPromptCacheClear(options?: {
  confirm?: (content: any) => Promise<boolean>;
  reload?: () => void;
  lang?: string;
}) {
  if (typeof window === "undefined" || hasCheckedBuildVersion) return;
  hasCheckedBuildVersion = true;

  const currentVersion = getCurrentBuildVersion();
  if (!currentVersion) return;

  const storage = safeLocalStorage();
  const seenVersion = storage.getItem(BUILD_VERSION_STORAGE_KEY);
  if (seenVersion === currentVersion) return;

  const [existingConfig, existingChat] = await Promise.all([
    indexedDBStorage.getItem(StoreKey.Config),
    indexedDBStorage.getItem(StoreKey.Chat),
  ]);

  // First-time visitors have no stale cache; record the current build silently.
  if (!seenVersion && !existingConfig && !existingChat) {
    storage.setItem(BUILD_VERSION_STORAGE_KEY, currentVersion);
    return;
  }

  storage.setItem(BUILD_VERSION_STORAGE_KEY, currentVersion);

  const confirm =
    options?.confirm ?? (await import("@/app/components/ui-lib")).showConfirm;
  const reload = options?.reload ?? (() => window.location.reload());

  const confirmed = await confirm(
    getUpdatePromptContent(currentVersion.slice(0, 7), options?.lang),
  );
  if (confirmed) {
    await clearConfigAndBrowserCaches();
    reload();
  }
}

export function resetBuildVersionCheckForTest() {
  hasCheckedBuildVersion = false;
}
