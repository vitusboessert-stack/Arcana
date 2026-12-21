// Neutral rendered cloth and skin keep their baked illumination when dyed.
const parts = import.meta.glob("../assets/traveller/*.webp", {
  eager: true,
  import: "default",
}) as Record<string, string>;
export function garment(
  name: string,
  color: string,
  x: number,
  y: number,
  w: number,
  h: number,
  mid = 142,
) {
  const texture = parts["../assets/traveller/" + name + ".webp"];
  const tint = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / mid);
  const id = "dye-" + name + "-" + color.slice(1);
  return `<defs><filter id="${id}" color-interpolation-filters="sRGB">
    <feComponentTransfer>${tint.map((v, i) => `<feFunc${"RGB"[i]} type="linear" slope="${v}"/>`).join("")}</feComponentTransfer>
  </filter></defs><image x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none" href="${texture}" filter="url(#${id})"/>`;
}
