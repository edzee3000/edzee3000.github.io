"use strict";

const source = "https://huggingface.co/datasets/edzee3000/ViRAP/resolve/main/petal-style-distillation-b16/";
const ids = ["dataset", "backbone", "seed", "case", "previous", "next", "gallery", "gallery-status"];
const [dataset, backbone, seed, caseSelect, previous, next, gallery, status] =
  ids.map(id => document.getElementById(id));

async function initGallery() {
  const response = await fetch(new URL("manifest.json", source));
  if (!response.ok) throw new Error("The example index could not be loaded.");
  const index = await response.json();
  const initialCase = "test_000094";

  function render() {
    const cases = index.datasets[dataset.value];
    const position = caseSelect.selectedIndex;
    const entry = cases[position];
    const variant = [backbone.value, "petal_full_b16_s" + seed.value].join("_");
    const isPST = dataset.value === "pst50";
    const images = [
      ["Reference", entry.reference],
      ["Content", entry.content],
      [isPST ? "Ground truth" : "PETAL target", entry.target],
      ...(isPST ? [["PETAL output", entry.petal]] : []),
      ["ViRAP output", entry.outputs[variant]],
    ];
    gallery.replaceChildren(...images.map(([label, path]) => {
      const figure = document.createElement("figure");
      const link = document.createElement("a");
      const image = document.createElement("img");
      const caption = document.createElement("figcaption");
      link.href = new URL(path, source).href;
      link.target = "_blank";
      link.rel = "noopener";
      link.setAttribute("aria-label", "Open " + label.toLowerCase() + " at full size in a new tab");
      image.alt = label;
      image.decoding = "async";
      image.loading = "lazy";
      image.src = link.href;
      image.addEventListener("error", () => {
        image.alt = label + " unavailable. Open the image link to retry.";
      }, { once: true });
      caption.textContent = label;
      link.append(image);
      figure.append(link, caption);
      return figure;
    }));
    status.textContent = "Case " + (position + 1) + " of " + cases.length + " · " + entry.id
      + " · batch 16 · seed " + seed.value;
    previous.disabled = position === 0;
    next.disabled = position === cases.length - 1;
  }

  function selectDataset(preferred) {
    caseSelect.replaceChildren(...index.datasets[dataset.value].map((entry, i) =>
      new Option(String(i + 1) + " · " + entry.id, entry.id)
    ));
    if (preferred && Array.from(caseSelect.options).some(option => option.value === preferred)) {
      caseSelect.value = preferred;
    }
    render();
  }

  dataset.addEventListener("change", () => selectDataset());
  [backbone, seed, caseSelect].forEach(control => control.addEventListener("change", render));
  previous.addEventListener("click", () => { caseSelect.selectedIndex -= 1; render(); });
  next.addEventListener("click", () => { caseSelect.selectedIndex += 1; render(); });
  [dataset, backbone, seed, caseSelect].forEach(control => { control.disabled = false; });
  selectDataset(initialCase);
}

initGallery().catch(() => {
  status.textContent = "The example index is unavailable. ";
  const link = document.createElement("a");
  link.href = source.replace("/resolve/", "/tree/");
  link.textContent = "Browse the images on Hugging Face.";
  status.append(link);
});
