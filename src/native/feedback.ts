import { Haptics, ImpactStyle, NotificationType } from "@capacitor/haptics";

export function impact(style: ImpactStyle = ImpactStyle.Medium): void {
  void Haptics.impact({ style }).catch(() => {
    // Haptics are best-effort; absent on web/desktop.
  });
}

export function success(): void {
  void Haptics.notification({ type: NotificationType.Success }).catch(() => {});
}
