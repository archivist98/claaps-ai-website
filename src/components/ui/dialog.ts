/** Keep the underlying cards still while the modal locks scrolling.
 * Overlay scrollbars (including mobile) need no reserved space. */
export function openDialog(dialog: HTMLDialogElement | null) {
  if (!dialog || dialog.open) return;
  const root = document.documentElement;
  const gutter = window.innerWidth - root.clientWidth;
  if (gutter > 0) {
    root.style.setProperty('--dialog-gutter', gutter + 'px');
    dialog.addEventListener('close', () => root.style.removeProperty('--dialog-gutter'), {
      once: true,
    });
  } else {
    root.style.removeProperty('--dialog-gutter');
  }
  dialog.showModal();
}
