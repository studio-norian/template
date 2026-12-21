import { execFileSync } from "node:child_process";

export function validatePaths(paths) {
  const forbidden = [
    /(^|\/)(google-services\.json|GoogleService-Info\.plist|[^/]*firebase-adminsdk[^/]*\.json|[^/]*service-account[^/]*\.json|[^/]+\.p8)$/i,
    /(^|\/)(node_modules|\.next|coverage|\.vitest|playwright-report|test-results)\//,
    /^(out|build|src-tauri\/target|src-tauri\/gen\/schemas)\//,
    /(^|\/)(next-env\.d\.ts|\.DS_Store)$|\.tsbuildinfo$/,
    /^src-tauri\/gen\/android\/(?:.*\/)?(build|\.gradle|\.cxx|\.tauri|\.externalNativeBuild|captures)\//,
    /^src-tauri\/gen\/android\/(?:.*\/)?(?:local\.properties|tauri\.properties|tauri\.settings\.gradle|tauri\.build\.gradle\.kts|proguard-tauri\.pro)$/,
    /^src-tauri\/gen\/android\/app\/src\/main\/(?:.*\/generated\/|jniLibs\/.*\.so$|assets\/tauri\.conf\.json$)/,
    /^src-tauri\/gen\/apple\/(?:build|Externals|Pods|assets)\//,
    /\/xcuserdata\/|\.xcarchive\/|\.(?:apk|aab|ipa|dmg|msi|deb|rpm|AppImage)$/i,
  ];
  return paths
    .filter((file) => forbidden.some((pattern) => pattern.test(file)))
    .map(
      (file) =>
        `${file}: generated artifact is in the Git index; unstage/untrack it and keep the ignore rule`,
    );
}
export function validate(root, environment = process.env) {
  return validatePaths(
    execFileSync("git", ["ls-files", "--cached", "-z"], {
      cwd: root,
      env: environment,
      encoding: "utf8",
    })
      .split("\0")
      .filter(Boolean),
  );
}
