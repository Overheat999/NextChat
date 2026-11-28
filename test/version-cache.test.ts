import { jest } from "@jest/globals";
import { StoreKey } from "../app/constant";
import {
  BUILD_VERSION_STORAGE_KEY,
  checkVersionAndPromptCacheClear,
  resetBuildVersionCheckForTest,
} from "../app/utils/version-cache";

function setBuildMeta(config: Record<string, string>) {
  document.head.innerHTML = "";
  const meta = document.createElement("meta");
  meta.name = "config";
  meta.content = JSON.stringify(config);
  document.head.appendChild(meta);
}

describe("checkVersionAndPromptCacheClear", () => {
  const deletedCaches: string[] = [];

  beforeEach(() => {
    resetBuildVersionCheckForTest();
    localStorage.clear();
    sessionStorage.clear();
    deletedCaches.length = 0;
    document.head.innerHTML = "";

    Object.defineProperty(window, "caches", {
      configurable: true,
      value: {
        keys: async () => ["chatgpt-next-web-cache", "chatgpt-next-web-file"],
        delete: async (name: string) => {
          deletedCaches.push(name);
          return true;
        },
      },
    });
  });

  test("silently records version for brand-new visitors", async () => {
    setBuildMeta({ commitHash: "hash001" });
    const confirm = jest.fn(async () => true);

    await checkVersionAndPromptCacheClear({ confirm, reload: jest.fn() });

    expect(confirm).not.toHaveBeenCalled();
    expect(localStorage.getItem(BUILD_VERSION_STORAGE_KEY)).toBe("hash001");
  });

  test("prompts once on version change, clears config/cookies/caches on confirm, and keeps chat/access", async () => {
    setBuildMeta({ commitHash: "hash002" });
    localStorage.setItem(BUILD_VERSION_STORAGE_KEY, "hash001");
    localStorage.setItem(StoreKey.Config, '{"old":true}');
    localStorage.setItem(StoreKey.Update, '{"v":1}');
    localStorage.setItem(StoreKey.Chat, '{"sessions":[1]}');
    localStorage.setItem(StoreKey.Access, '{"accessCode":"000818"}');
    sessionStorage.setItem("temp", "1");
    document.cookie = "session_cookie=abc;path=/";

    const confirm = jest.fn(async () => true);
    const reload = jest.fn();

    await checkVersionAndPromptCacheClear({ confirm, reload });

    expect(confirm).toHaveBeenCalledTimes(1);
    expect(reload).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem(BUILD_VERSION_STORAGE_KEY)).toBe("hash002");
    expect(localStorage.getItem(StoreKey.Config)).toBeNull();
    expect(localStorage.getItem(StoreKey.Update)).toBeNull();
    expect(localStorage.getItem(StoreKey.Chat)).toBe('{"sessions":[1]}');
    expect(localStorage.getItem(StoreKey.Access)).toBe(
      '{"accessCode":"000818"}',
    );
    expect(sessionStorage.getItem("temp")).toBeNull();
    expect(document.cookie).not.toContain("session_cookie=abc");
    expect(deletedCaches).toEqual(["chatgpt-next-web-cache"]);

    // Second check on same version should not prompt again
    resetBuildVersionCheckForTest();
    await checkVersionAndPromptCacheClear({ confirm, reload });
    expect(confirm).toHaveBeenCalledTimes(1);
  });

  test("does not clear caches or reload when user cancels", async () => {
    setBuildMeta({ commitHash: "hash003" });
    localStorage.setItem(BUILD_VERSION_STORAGE_KEY, "hash002");
    localStorage.setItem(StoreKey.Config, '{"old":true}');

    const confirm = jest.fn(async () => false);
    const reload = jest.fn();

    await checkVersionAndPromptCacheClear({ confirm, reload });

    expect(confirm).toHaveBeenCalledTimes(1);
    expect(reload).not.toHaveBeenCalled();
    expect(localStorage.getItem(BUILD_VERSION_STORAGE_KEY)).toBe("hash003");
    expect(localStorage.getItem(StoreKey.Config)).toBe('{"old":true}');
  });
});
