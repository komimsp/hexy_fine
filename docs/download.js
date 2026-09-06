(function () {
  "use strict";
  const repository = "komimsp/hexy_fine";
  const api = `https://api.github.com/repos/${repository}/releases/latest`;
  const button = document.getElementById("download-button");
  const name = document.getElementById("download-name");
  const size = document.getElementById("download-size");
  const version = document.getElementById("download-version");
  const status = document.getElementById("download-status");

  function formatBytes(bytes) {
    return `${(Number(bytes || 0) / (1024 * 1024)).toFixed(1)} MB`;
  }

  fetch(api, { headers: { Accept: "application/vnd.github+json" } })
    .then(function (response) { if (!response.ok) throw new Error(`HTTP ${response.status}`); return response.json(); })
    .then(function (release) {
      const asset = (release.assets || []).find(function (row) { return /^HexyFine-Setup-.+\.exe$/i.test(row.name || ""); });
      if (!asset) throw new Error("Brak instalatora w najnowszym wydaniu.");
      button.href = asset.browser_download_url;
      button.classList.remove("download-button--disabled");
      button.removeAttribute("aria-disabled");
      name.textContent = asset.name;
      size.textContent = formatBytes(asset.size);
      version.textContent = `Wersja ${String(release.tag_name || "").replace(/^v/i, "")}`;
      status.textContent = "Oficjalny instalator jest gotowy do pobrania.";
    })
    .catch(function () {
      button.removeAttribute("href");
      button.classList.add("download-button--disabled");
      button.setAttribute("aria-disabled", "true");
      size.textContent = "chwilowo niedostępny";
      status.textContent = "Instalator będzie dostępny po opublikowaniu wydania.";
    });
})();
