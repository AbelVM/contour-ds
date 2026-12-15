  // Value formatting: opt-in Intl formatting for kpi/stat/readout/coordinate. `format` is a preset or JSON of Intl options; `locale` defaults to runtime locale; returns raw value on failure.
  /** Format a value with the component's supported Intl presets. */
  export function formatValue(value, format, locale, unit) {
    if (!format) return value;
    const loc = locale || (typeof navigator !== "undefined" && navigator.language) || "en";
    // R34-59: a JSON format string is Intl options, so a consumer can name the
    // calendar system, numbering system and time zone (DST is resolved by Intl
    // for the named zone) rather than being stuck with the runtime defaults.
    const jsonOpts = (() => { if (typeof format === "string" && format.trim()[0] === "{") { try { return JSON.parse(format); } catch (e) { return null; } } return null; })();
    if (format === "date" || format === "time" || (jsonOpts && ("dateStyle" in jsonOpts || "timeStyle" in jsonOpts || "calendar" in jsonOpts || "timeZone" in jsonOpts))) {
      try {
        const opts = jsonOpts || (format === "time" ? { timeStyle: "short" } : undefined);
        return new Intl.DateTimeFormat(loc, opts).format(new Date(value));
      } catch (e) { return value; }
    }
    if (format === "relative") {
      try {
        const num = Number(value);
        // Interpret the value as seconds from now unless it is an ISO date.
        let seconds = num;
        if (Number.isNaN(num)) {
          const then = new Date(value).getTime();
          if (Number.isFinite(then)) seconds = (then - Date.now()) / 1000;
        }
        const rtf = new Intl.RelativeTimeFormat(loc, { numeric: "auto" });
        if (Math.abs(seconds) < 60) return rtf.format(Math.round(seconds), "second");
        if (Math.abs(seconds) < 3600) return rtf.format(Math.round(seconds / 60), "minute");
        if (Math.abs(seconds) < 86400) return rtf.format(Math.round(seconds / 3600), "hour");
        return rtf.format(Math.round(seconds / 86400), "day");
      } catch (e) { return value; }
    }
    let opts = {};
    if (format === "currency") opts = { style: "currency", currency: "USD" };
    else if (format === "percent") opts = { style: "percent" };
    else if (format === "compact") opts = { notation: "compact" };
    else if (format === "unit") opts = { style: "unit", unit: unit || "meter" };
    else if (format !== "number") {
      try { opts = JSON.parse(format); } catch (e) { return value; }
    }
    try { return new Intl.NumberFormat(loc, opts).format(Number(value)); }
    catch (e) { return value; }
  }

  /**
   * R34-59: the locale's first day of the week (0=Sunday … 6=Saturday), for a
   * calendar or date grid that must not assume Sunday. Uses `Intl.Locale`
   * `weekInfo`/`firstDay` where the platform exposes it, else a small region
   * table, else 0. DST and calendar-system edges are Intl's job; this is only
   * the week-start seam a grid needs.
   */
  export function weekStart(locale) {
    const loc = locale || (typeof navigator !== "undefined" && navigator.language) || "en";
    try {
      const info = new Intl.Locale(loc).weekInfo || new Intl.Locale(loc).getWeekInfo?.();
      if (info && typeof info.firstDay === "number") return info.firstDay % 7;
      const fd = new Intl.Locale(loc).firstDay;
      if (typeof fd === "number") return fd % 7;
    } catch (e) { /* older platform without weekInfo */ }
    // Region fallback: most of the world starts Monday (1); the US/Canada/JP
    // start Sunday (0); much of the Middle East starts Saturday (6).
    const region = (() => { try { return new Intl.Locale(loc).region; } catch (e) { return ""; } })();
    if (/^(US|CA|JP|IL|MO|PH|IN|TW|HK|KR|ZA|NG|KE|GH|ET|UG|TZ|ZW|ZM|MW|NA|BW|LS|SZ|SS|SD|MU|SC|AO|MZ|CV|ST|GW|GQ|GA|CF|TD|CD|CG|CM|CI|BJ|BF|ML|NE|SN|TG|LR|SL|GM|GN|GW|MR|DJ|SO|ER|BI|RW|AF|IR|SY|IQ|JO|LB|PS|YE|OM|AE|QA|BH|KW|SA|EG|LY|TN|DZ|MA|EH|SU|NP|BD|PK|MM|LA|KH|TH|VN|MY|SG|BN|TL|PG|FJ|SB|VU|WS|TO|KI|TV|NR|MH|FM|PW|CL|PE|CO|VE|EC|GY|SR|PY|UY|BO|AR|CR|DO|GT|HN|NI|PA|SV|BZ|JM|TT|GD|LC|VC|BB|BS|KN|DM|AG|AW|CW|SX|BQ|AI|GP|MQ|MS|KY|TC|VG|PR|VI|GU|AS|MP|UM|FK|GS|IO|TF|HM|NF|CX|CC|AQ|BV|HK|MO|TW|KR|KP|JP)$/.test(region)) return 0;
    if (/^(IL|IR|AF|BD|PK|MM|NP|BT|MV|SD|DJ|SO|YE|OM|QA|BH|KW|AE|SA|JO|LB|SY|IQ|PS|EG|LY|TN|DZ|MA|EH)$/.test(region)) return 6;
    return 1;
  }

