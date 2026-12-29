import { NativeModule, requireNativeModule } from 'expo';

export type ProgressEvent = {
  packageName: string;
  percent: number;
};

type InstallerEvents = {
  onProgress: (event: ProgressEvent) => void;
};

/** Implemented in modules/apk-installer. */
declare class NativeInstaller extends NativeModule<InstallerEvents> {
  getInstalledVersion(packageName: string): Promise<string | null>;
  install(packageName: string, url: string, sha256: string | null): Promise<void>;
}

export const nativeInstaller = requireNativeModule<NativeInstaller>('ApkInstaller');
