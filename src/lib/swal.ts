type Icon = "success" | "error" | "warning" | "info" | "question";

const base = {
  confirmButtonColor: "#059669",
  cancelButtonColor: "#64748b",
  buttonsStyling: true,
  reverseButtons: true,
};

export async function swalAlert(opts: {
  title: string;
  text?: string;
  icon?: Icon;
  confirmButtonText?: string;
}) {
  const Swal = (await import("sweetalert2")).default;
  return Swal.fire({
    ...base,
    title: opts.title,
    text: opts.text,
    icon: opts.icon ?? "info",
    confirmButtonText: opts.confirmButtonText ?? "Oke",
  });
}

export async function swalToast(title: string, icon: Icon = "success") {
  const Swal = (await import("sweetalert2")).default;
  return Swal.fire({
    toast: true,
    position: "top-end",
    icon,
    title,
    showConfirmButton: false,
    timer: 2200,
    timerProgressBar: true,
  });
}

export async function swalConfirm(opts: {
  title: string;
  text?: string;
  confirmButtonText?: string;
  cancelButtonText?: string;
  icon?: Icon;
}): Promise<boolean> {
  const Swal = (await import("sweetalert2")).default;
  const result = await Swal.fire({
    ...base,
    title: opts.title,
    text: opts.text,
    icon: opts.icon ?? "question",
    showCancelButton: true,
    confirmButtonText: opts.confirmButtonText ?? "Ya, lanjutkan",
    cancelButtonText: opts.cancelButtonText ?? "Batal",
  });
  return result.isConfirmed;
}
