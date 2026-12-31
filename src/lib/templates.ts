/** Ganti placeholder `{nama_variabel}` pada template pesan. */
export function renderTemplate(
  template: string,
  vars: Record<string, string>
): string {
  return template.replace(/\{([a-z_]+)\}/gi, (match, key: string) => {
    const value = vars[key.toLowerCase()];
    return value !== undefined ? value : match;
  });
}
