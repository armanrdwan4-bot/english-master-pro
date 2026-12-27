(() => {
  const navToggle = document.getElementById("nav-toggle");
  const navLinks = document.getElementById("nav-links");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(open));
    });
    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  const copyBtn = document.getElementById("copy-sha256");
  const checksumEl = document.getElementById("apk-sha256");
  if (copyBtn && checksumEl) {
    copyBtn.addEventListener("click", async () => {
      const value = checksumEl.textContent.trim();
      if (!value || value.toLowerCase().includes("pending")) return;
      try {
        await navigator.clipboard.writeText(value);
        copyBtn.textContent = "Copied!";
        setTimeout(() => {
          copyBtn.textContent = "Copy SHA-256";
        }, 1800);
      } catch (_) {
        copyBtn.textContent = "Copy Manually";
        setTimeout(() => {
          copyBtn.textContent = "Copy SHA-256";
        }, 1800);
      }
    });
  }

  const applyReleaseMeta = (meta) => {
    const setText = (id, text) => {
      const el = document.getElementById(id);
      if (el && text != null) el.textContent = String(text);
    };

    const versionLabel = `v${meta.versionName} (code ${meta.versionCode})`;
    setText("meta-version", versionLabel);
    setText("hero-version", `v${meta.versionName}`);
    setText("meta-package", meta.packageName);
    setText("meta-android", meta.minAndroid);
    setText("meta-target", meta.targetAndroid);
    setText("meta-size", meta.apkSizeLabel || "Pending signed release build");
    setText("hero-size", meta.apkSizeLabel || "Pending signed build");
    setText("meta-updated", meta.updatedAt || "Not yet published");

    const downloadBtn = document.getElementById("download-apk-btn");
    const statusBanner = document.getElementById("release-status-banner");
    const apkHref = meta.apkDownloadPath || `./downloads/${meta.apkFileName}`;

    if (meta.releaseApkReady === true && meta.sha256) {
      setText("apk-sha256", meta.sha256);
      if (copyBtn) copyBtn.disabled = false;
      if (downloadBtn) {
        downloadBtn.setAttribute("href", apkHref);
        downloadBtn.setAttribute("download", meta.apkFileName);
        downloadBtn.setAttribute("aria-disabled", "false");
        downloadBtn.textContent = `FREE DOWNLOAD APK (v${meta.versionName})`;
      }
      if (statusBanner) {
        statusBanner.classList.add("ready");
        statusBanner.textContent =
          `Verified signed release APK ready (${meta.apkSizeLabel}). Check the SHA-256 checksum below before installing.`;
      }
    } else {
      setText("apk-sha256", "Pending signed release build — run distribution/scripts/prepare-release.sh");
      if (copyBtn) copyBtn.disabled = true;
      if (downloadBtn) {
        downloadBtn.setAttribute("href", "#release-info");
        downloadBtn.removeAttribute("download");
        downloadBtn.setAttribute("aria-disabled", "true");
        downloadBtn.textContent = "FREE DOWNLOAD APK (Sign Release First)";
      }
      if (statusBanner) {
        statusBanner.classList.remove("ready");
        statusBanner.textContent =
          "Release APK status: signing keystore not yet configured. Upload your signed release APK and update release-meta.json to activate the direct download link.";
      }
    }
  };

  fetch("./release-meta.json", { cache: "no-store" })
    .then((res) => (res.ok ? res.json() : null))
    .then((meta) => {
      if (meta) applyReleaseMeta(meta);
    })
    .catch(() => {
      // Keeps static honest fallback text when opened directly via file://
    });
})();
