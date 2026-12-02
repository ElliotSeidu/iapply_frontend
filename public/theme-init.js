/* Applies the stored colour-scheme override before first paint (prevents a flash
 * of the wrong theme). External + synchronous so it stays CSP-compatible. */
(function () {
    try {
        var v = localStorage.getItem("iapply_theme");
        if (v !== "light" && v !== "dark") return;
        var m = document.querySelector('meta[name="color-scheme"]');
        if (m) m.setAttribute("content", v);
        var c = v === "dark" ? "#0d0c12" : "#fbfaff";
        document.querySelectorAll('meta[name="theme-color"]').forEach(function (t) {
            t.setAttribute("content", c);
            t.removeAttribute("media");
        });
    } catch (e) {
        /* storage blocked: follow the system preference */
    }
})();
