(function () {
  const SEO_LINTER = {
    styles: {
      header:
        "background: #1e293b; color: #38bdf8; padding: 6px; font-weight: bold; border-radius: 4px;",
      issue: "font-weight: bold; color: #f87171;",
      success: "color: #4ade80;",
      warning: "color: #fbbf24;",
      metric:
        "background: #1e293b; color: #fbbf24; padding: 2px 5px; border-radius: 3px; font-weight: bold;",
      info: "color: #94a3b8; font-style: italic;",
      section: "color: #38bdf8; font-weight: bold; font-size: 14px;",
    },

    issues: [],
    warnings: [],

    report(
      title,
      { problem, impact, solution, elements = [] },
      severity = "error",
    ) {
      const item = { title, problem, impact, solution, elements };
      severity === "error" ? this.issues.push(item) : this.warnings.push(item);

      const style =
        severity === "error" ? this.styles.issue : this.styles.warning;
      const icon = severity === "error" ? "⚠️" : "⚡";

      console.groupCollapsed(
        `%c${icon} SEO ${severity === "error" ? "Issue" : "Warning"}: ${title}`,
        style,
      );
      console.log(
        `%cProblem: %c${problem}`,
        "font-weight: bold",
        "color: inherit",
      );
      console.log(
        `%cImpact:  %c${impact}`,
        "font-weight: bold",
        "color: inherit",
      );
      console.log(
        `%cFix:     %c${solution}`,
        "font-weight: bold",
        "color: #4ade80",
      );
      if (elements.length > 0) {
        console.log(
          "%cAffected Elements:",
          "font-weight: bold; color: #38bdf8;",
        );
        elements.forEach((el) => console.log(el));
      }
      console.groupEnd();
    },

    success(message) {
      console.log(`%c✅ ${message}`, this.styles.success);
    },

    audits: {
      // --- 1. META TAGS ---
      checkMetaTags() {
        console.log("\n%c━━━ 📝 META TAGS ━━━", this.styles.section);

        // Title tag
        const title = document.querySelector("title");
        if (!title || !title.textContent.trim()) {
          this.report("Missing Title Tag", {
            problem: "No <title> tag found or it's empty.",
            impact: "Critical ranking factor. Title appears in search results.",
            solution:
              "Add <title>Your Page Title (50-60 chars)</title> in <head>.",
          });
        } else {
          const titleLength = title.textContent.trim().length;
          if (titleLength < 30) {
            this.report(
              "Title Too Short",
              {
                problem: `Title is only ${titleLength} characters.`,
                impact:
                  "May not be descriptive enough for users and search engines.",
                solution:
                  "Aim for 50-60 characters for optimal display in SERPs.",
              },
              "warning",
            );
          } else if (titleLength > 60) {
            this.report(
              "Title Too Long",
              {
                problem: `Title is ${titleLength} characters (gets truncated at ~60).`,
                impact: "Title will be cut off in search results.",
                solution:
                  "Shorten to 50-60 characters. Put important keywords first.",
              },
              "warning",
            );
          } else {
            this.success(
              `Title tag: "${title.textContent.trim()}" (${titleLength} chars)`,
            );
          }
        }

        // Meta description
        const description = document.querySelector('meta[name="description"]');
        if (!description || !description.content.trim()) {
          this.report("Missing Meta Description", {
            problem: "No meta description found.",
            impact: "Google may generate its own snippet from page content.",
            solution:
              'Add <meta name="description" content="Your description (120-160 chars)">',
          });
        } else {
          const descLength = description.content.trim().length;
          if (descLength < 120) {
            this.report(
              "Meta Description Too Short",
              {
                problem: `Description is only ${descLength} characters.`,
                impact: "Not utilizing full SERP snippet space.",
                solution: "Aim for 120-160 characters for optimal display.",
              },
              "warning",
            );
          } else if (descLength > 160) {
            this.report(
              "Meta Description Too Long",
              {
                problem: `Description is ${descLength} characters (truncates at ~160).`,
                impact: "Description will be cut off in search results.",
                solution: "Shorten to 120-160 characters.",
              },
              "warning",
            );
          } else {
            this.success(`Meta description: ${descLength} chars`);
          }
        }

        // Canonical URL
        const canonical = document.querySelector('link[rel="canonical"]');
        if (!canonical) {
          this.report(
            "Missing Canonical URL",
            {
              problem: "No canonical link tag found.",
              impact:
                "Risk of duplicate content penalties if page has multiple URLs.",
              solution:
                'Add <link rel="canonical" href="https://example.com/page">',
            },
            "warning",
          );
        } else {
          this.success(`Canonical URL: ${canonical.href}`);
        }

        // Open Graph tags
        const ogTitle = document.querySelector('meta[property="og:title"]');
        const ogDescription = document.querySelector(
          'meta[property="og:description"]',
        );
        const ogImage = document.querySelector('meta[property="og:image"]');

        if (!ogTitle || !ogDescription || !ogImage) {
          this.report(
            "Incomplete Open Graph Tags",
            {
              problem: "Missing og:title, og:description, or og:image.",
              impact:
                "Poor social media sharing experience (Facebook, LinkedIn).",
              solution:
                'Add <meta property="og:title/description/image" content="...">',
            },
            "warning",
          );
        } else {
          this.success("Open Graph tags present");
        }

        // Twitter Card
        const twitterCard = document.querySelector('meta[name="twitter:card"]');
        if (!twitterCard) {
          this.report(
            "Missing Twitter Card",
            {
              problem: "No twitter:card meta tag.",
              impact: "Suboptimal Twitter/X sharing experience.",
              solution:
                'Add <meta name="twitter:card" content="summary_large_image">',
            },
            "warning",
          );
        } else {
          this.success(`Twitter Card: ${twitterCard.content}`);
        }

        // Robots meta
        const robots = document.querySelector('meta[name="robots"]');
        if (
          robots &&
          (robots.content.includes("noindex") ||
            robots.content.includes("nofollow"))
        ) {
          this.report(
            "Robots Restriction Detected",
            {
              problem: `Meta robots contains: ${robots.content}`,
              impact: "Page may not be indexed or links not followed.",
              solution: "Remove noindex/nofollow unless intentional.",
              elements: [robots],
            },
            "warning",
          );
        }
      },

      // --- 2. MOBILE OPTIMIZATION ---
      checkMobile() {
        console.log("\n%c━━━ 📱 MOBILE OPTIMIZATION ━━━", this.styles.section);

        const viewport = document.querySelector('meta[name="viewport"]');
        if (!viewport) {
          this.report("Missing Viewport Meta Tag", {
            problem: "No viewport meta tag found.",
            impact:
              "Page won't be mobile-friendly. Google penalizes non-mobile sites.",
            solution:
              'Add <meta name="viewport" content="width=device-width, initial-scale=1">',
          });
        } else if (!viewport.content.includes("width=device-width")) {
          this.report("Incorrect Viewport Configuration", {
            problem: "Viewport doesn't include width=device-width.",
            impact: "Mobile rendering issues.",
            solution: 'Set content="width=device-width, initial-scale=1"',
            elements: [viewport],
          });
        } else {
          this.success("Viewport meta tag configured");
        }

        // Check for mobile-unfriendly font sizes
        const smallText = Array.from(
          document.querySelectorAll("p, span, div, li, a"),
        ).filter((el) => {
          const fontSize = parseInt(window.getComputedStyle(el).fontSize);
          return fontSize < 12 && el.textContent.trim().length > 20;
        });

        if (smallText.length > 0) {
          this.report(
            "Small Font Sizes Detected",
            {
              problem: `${smallText.length} elements have font-size < 12px with significant text.`,
              impact: "Poor mobile readability. May affect mobile ranking.",
              solution: "Use minimum 14-16px for body text on mobile.",
              elements: smallText.slice(0, 5),
            },
            "warning",
          );
        }
      },

      // --- 3. SEMANTIC STRUCTURE ---
      checkStructure() {
        console.log("\n%c━━━ 📐 SEMANTIC STRUCTURE ━━━", this.styles.section);

        // H1 check
        const h1s = document.querySelectorAll("h1");
        if (h1s.length === 0) {
          this.report("Missing H1", {
            problem: "No H1 tag found.",
            impact: "Confusion for crawlers regarding primary topic.",
            solution: "Add exactly one H1 per page as the main heading.",
          });
        } else if (h1s.length > 1) {
          this.report("Multiple H1s", {
            problem: `Found ${h1s.length} H1 tags.`,
            impact: "Dilutes primary topic signal to search engines.",
            solution: "Use only one H1. Convert others to H2/H3.",
            elements: Array.from(h1s),
          });
        } else {
          this.success(`H1: "${h1s[0].textContent.trim()}"`);
        }

        // Heading hierarchy check
        const headings = Array.from(
          document.querySelectorAll("h1, h2, h3, h4, h5, h6"),
        );
        const levels = headings.map((h) => parseInt(h.tagName.substring(1)));

        let previousLevel = 0;
        let hierarchyIssues = [];

        levels.forEach((level, i) => {
          if (level - previousLevel > 1) {
            hierarchyIssues.push({
              element: headings[i],
              issue: `Skipped from H${previousLevel || 0} to H${level}`,
            });
          }
          previousLevel = level;
        });

        if (hierarchyIssues.length > 0) {
          this.report(
            "Broken Heading Hierarchy",
            {
              problem: "Heading levels skip (e.g., H1 → H3 without H2).",
              impact: "Confuses document outline and accessibility tools.",
              solution: "Maintain sequential order: H1 → H2 → H3, etc.",
              elements: hierarchyIssues.map(
                (h) =>
                  `${h.element.tagName}: "${h.element.textContent.trim()}" (${h.issue})`,
              ),
            },
            "warning",
          );
        } else if (headings.length > 1) {
          this.success("Heading hierarchy is valid");
        }

        // Main landmark
        const main = document.querySelector("main");
        if (!main) {
          this.report(
            "Missing <main> Landmark",
            {
              problem: "No <main> element found.",
              impact: "Hurts accessibility and semantic HTML structure.",
              solution: "Wrap primary content in <main> tags.",
            },
            "warning",
          );
        } else {
          this.success("<main> landmark present");
        }
      },

      // --- 4. IMAGES ---
      checkImages() {
        console.log("\n%c━━━ 🖼️ IMAGES ━━━", this.styles.section);

        // Missing alt text
        const noAlt = document.querySelectorAll("img:not([alt])");
        if (noAlt.length > 0) {
          this.report("Missing Alt Text", {
            problem: `${noAlt.length} images have no alt attribute.`,
            impact: "Search engines can't index images; accessibility failure.",
            solution:
              "Add descriptive alt text to all images. Use alt='' for decorative images.",
            elements: Array.from(noAlt).slice(0, 5),
          });
        }

        // Empty alt text (not decorative)
        const emptyAlt = Array.from(
          document.querySelectorAll('img[alt=""]'),
        ).filter(
          (img) =>
            !img.closest("a") && img.clientWidth > 50 && img.clientHeight > 50,
        );
        if (emptyAlt.length > 0) {
          this.report(
            "Empty Alt Text on Meaningful Images",
            {
              problem: `${emptyAlt.length} large images have empty alt text.`,
              impact:
                "Meaningful images treated as decorative. Lost SEO opportunity.",
              solution:
                "Add descriptive alt text. Reserve alt='' only for decorative images.",
              elements: emptyAlt.slice(0, 5),
            },
            "warning",
          );
        }

        // Large images without optimization hints
        const unoptimized = Array.from(document.querySelectorAll("img")).filter(
          (img) =>
            img.naturalWidth > 1920 &&
            !img.hasAttribute("loading") &&
            !img.hasAttribute("fetchpriority"),
        );

        if (unoptimized.length > 0) {
          this.report(
            "Unoptimized Large Images",
            {
              problem: `${unoptimized.length} images >1920px wide lack loading/fetchpriority attributes.`,
              impact: "Slower page load, worse Core Web Vitals.",
              solution:
                "Add loading='lazy' for below-fold images, fetchpriority='high' for LCP image.",
              elements: unoptimized.slice(0, 5),
            },
            "warning",
          );
        }

        const totalImages = document.querySelectorAll("img").length;
        if (totalImages > 0 && noAlt.length === 0) {
          this.success(`All ${totalImages} images have alt attributes`);
        }
      },

      // --- 5. LINKS ---
      checkLinks() {
        console.log("\n%c━━━ 🔗 LINKS ━━━", this.styles.section);

        // Internal links without text
        const emptyLinks = Array.from(document.querySelectorAll("a")).filter(
          (a) => !a.textContent.trim() && !a.querySelector("img[alt]"),
        );

        if (emptyLinks.length > 0) {
          this.report("Empty Links", {
            problem: `${emptyLinks.length} links have no text or alt text.`,
            impact:
              "Crawlers can't understand link purpose. Accessibility issue.",
            solution:
              "Add descriptive text or ensure images inside links have alt text.",
            elements: emptyLinks.slice(0, 5),
          });
        }

        // Generic anchor text
        const genericText = ["click here", "read more", "here", "link", "more"];
        const genericLinks = Array.from(document.querySelectorAll("a")).filter(
          (a) => genericText.includes(a.textContent.trim().toLowerCase()),
        );

        if (genericLinks.length > 0) {
          this.report(
            "Generic Anchor Text",
            {
              problem: `${genericLinks.length} links use generic text like "click here".`,
              impact: "Missed keyword opportunity. Poor user experience.",
              solution:
                "Use descriptive anchor text that explains the destination.",
              elements: genericLinks.slice(0, 5),
            },
            "warning",
          );
        }

        // External links without rel
        const externalLinks = Array.from(
          document.querySelectorAll("a[href^='http']"),
        ).filter((a) => !a.href.includes(window.location.hostname));

        const noRel = externalLinks.filter((a) => !a.hasAttribute("rel"));
        if (noRel.length > 0) {
          this.report(
            "External Links Without rel Attribute",
            {
              problem: `${noRel.length} external links lack rel='noopener' or rel='nofollow'.`,
              impact:
                "Security risk (tabnabbing). May pass PageRank unintentionally.",
              solution:
                "Add rel='noopener' (or 'nofollow' for untrusted links).",
              elements: noRel.slice(0, 5),
            },
            "warning",
          );
        }
      },

      // --- 6. STRUCTURED DATA ---
      checkStructuredData() {
        console.log("\n%c━━━ 📊 STRUCTURED DATA ━━━", this.styles.section);

        const jsonLd = document.querySelectorAll(
          'script[type="application/ld+json"]',
        );

        if (jsonLd.length === 0) {
          this.report(
            "Missing Structured Data",
            {
              problem: "No JSON-LD structured data found.",
              impact:
                "Missing rich snippets (stars, breadcrumbs, etc.) in search results.",
              solution:
                "Add Schema.org markup for your content type (Article, Product, etc.).",
            },
            "warning",
          );
        } else {
          let validSchemas = 0;
          jsonLd.forEach((script) => {
            try {
              const data = JSON.parse(script.textContent);
              if (data["@type"]) {
                validSchemas++;
                console.log(
                  `%c  ✓ Schema.org type: ${data["@type"]}`,
                  this.styles.info,
                );
              }
            } catch (e) {
              this.report("Invalid JSON-LD", {
                problem: "JSON-LD script has syntax errors.",
                impact: "Structured data won't be parsed by search engines.",
                solution: "Fix JSON syntax errors.",
                elements: [script],
              });
            }
          });
          if (validSchemas > 0) {
            this.success(`${validSchemas} valid Schema.org markup(s) found`);
          }
        }
      },

      // --- 7. CORE WEB VITALS (LIVE) ---
      checkPerformance() {
        console.log("\n%c━━━ 📊 CORE WEB VITALS ━━━", this.styles.section);

        // FCP Audit
        new PerformanceObserver((entryList) => {
          for (const entry of entryList.getEntriesByName(
            "first-contentful-paint",
          )) {
            const score = entry.startTime.toFixed(0);
            const status =
              score < 1800
                ? "✅ GOOD"
                : score < 3000
                  ? "⚠️ NEEDS IMPROVEMENT"
                  : "❌ POOR";
            console.log(`%cFCP: ${score}ms [${status}]`, this.styles.metric);

            if (score >= 3000) {
              this.report("Slow First Contentful Paint", {
                problem: `FCP took ${score}ms (target: <1.8s).`,
                impact: "Users see blank page for too long. Hurts rankings.",
                solution:
                  "Optimize critical rendering path, reduce render-blocking resources.",
              });
            }
          }
        }).observe({ type: "paint", buffered: true });

        // LCP Audit
        new PerformanceObserver((entryList) => {
          const entries = entryList.getEntries();
          const lastEntry = entries[entries.length - 1];
          const score = lastEntry.startTime.toFixed(0);
          const status =
            score < 2500
              ? "✅ GOOD"
              : score < 4000
                ? "⚠️ NEEDS IMPROVEMENT"
                : "❌ POOR";

          console.log(`%cLCP: ${score}ms [${status}]`, this.styles.metric);
          console.log(
            `%c   ↳ LCP Element:`,
            this.styles.info,
            lastEntry.element,
          );

          if (score >= 4000) {
            this.report("Poor LCP", {
              problem: `Largest Contentful Paint took ${score}ms (target: <2.5s).`,
              impact:
                "Critical ranking factor. Google heavily penalizes slow LCP.",
              solution:
                "Optimize LCP element. Use fetchpriority='high' if it's an image.",
              elements: [lastEntry.element],
            });
          } else if (score >= 2500) {
            this.report(
              "Slow LCP",
              {
                problem: `LCP took ${score}ms (target: <2.5s).`,
                impact: "Room for improvement in Core Web Vitals score.",
                solution: "Optimize this element's loading priority.",
                elements: [lastEntry.element],
              },
              "warning",
            );
          }
        }).observe({ type: "largest-contentful-paint", buffered: true });

        // CLS Audit
        let clsValue = 0;
        new PerformanceObserver((entryList) => {
          for (const entry of entryList.getEntries()) {
            if (!entry.hadRecentInput) {
              clsValue += entry.value;
              const status =
                clsValue < 0.1 ? "✅" : clsValue < 0.25 ? "⚠️" : "❌";
              console.warn(
                `%c${status} Layout Shift Detected! CLS: ${clsValue.toFixed(3)}`,
                "color: #f43f5e",
              );
              entry.sources?.forEach((source) =>
                console.log("   ↳ Element:", source.node),
              );

              if (clsValue >= 0.25) {
                this.report("Poor Cumulative Layout Shift", {
                  problem: `CLS is ${clsValue.toFixed(3)} (target: <0.1).`,
                  impact:
                    "Frustrating user experience. Negative ranking signal.",
                  solution:
                    "Add explicit dimensions to images/videos. Avoid inserting content above existing content.",
                  elements: entry.sources?.map((s) => s.node) || [],
                });
              }
            }
          }
        }).observe({ type: "layout-shift", buffered: true });

        // INP (Interaction to Next Paint) - new Core Web Vital
        if (
          "PerformanceObserver" in window &&
          PerformanceObserver.supportedEntryTypes.includes("event")
        ) {
          new PerformanceObserver((entryList) => {
            for (const entry of entryList.getEntries()) {
              const duration = entry.duration;
              if (duration > 200) {
                console.warn(
                  `%c⚠️ Slow Interaction (INP): ${duration.toFixed(0)}ms`,
                  "color: #f43f5e",
                );
                console.log("   ↳ Event:", entry.name, "on", entry.target);
              }
            }
          }).observe({ type: "event", buffered: true, durationThreshold: 16 });
        }
      },

      // --- 8. CONTENT QUALITY ---
      checkContent() {
        console.log("\n%c━━━ 📄 CONTENT QUALITY ━━━", this.styles.section);

        const bodyText = document.body.innerText || "";
        const wordCount = bodyText.trim().split(/\s+/).length;

        if (wordCount < 300) {
          this.report(
            "Thin Content",
            {
              problem: `Page has only ~${wordCount} words.`,
              impact:
                "May be flagged as 'thin content' by Google. Hard to rank.",
              solution:
                "Add substantial, valuable content (aim for 600+ words for blog posts).",
            },
            "warning",
          );
        } else {
          console.log(`%c  Word count: ~${wordCount} words`, this.styles.info);
        }

        // Check for duplicate title and H1
        const title = document.querySelector("title")?.textContent.trim();
        const h1 = document.querySelector("h1")?.textContent.trim();
        if (title && h1 && title === h1) {
          this.report(
            "Duplicate Title and H1",
            {
              problem: "Title tag and H1 are identical.",
              impact: "Missed opportunity to target different keywords.",
              solution:
                "Make H1 slightly different from title tag to capture more keyword variations.",
            },
            "warning",
          );
        }
      },

      // --- 9. TECHNICAL SEO ---
      checkTechnical() {
        console.log("\n%c━━━ ⚙️ TECHNICAL SEO ━━━", this.styles.section);

        // Check for HTTPS
        if (location.protocol !== "https:") {
          this.report("Not Using HTTPS", {
            problem: "Page is served over HTTP, not HTTPS.",
            impact:
              "Google prioritizes HTTPS sites. Security warning in browsers.",
            solution: "Install SSL certificate and redirect HTTP to HTTPS.",
          });
        } else {
          this.success("HTTPS enabled");
        }

        // Check for hreflang (if applicable)
        const hreflang = document.querySelectorAll(
          'link[rel="alternate"][hreflang]',
        );
        if (hreflang.length > 0) {
          this.success(
            `${hreflang.length} hreflang tags found (multi-language setup)`,
          );
        }

        // Check language declaration
        const htmlLang = document.documentElement.lang;
        if (!htmlLang) {
          this.report(
            "Missing Language Declaration",
            {
              problem: "No lang attribute on <html> tag.",
              impact:
                "Search engines may not correctly identify page language.",
              solution:
                'Add lang="en" (or appropriate language) to <html> tag.',
            },
            "warning",
          );
        } else {
          this.success(`Language: ${htmlLang}`);
        }

        // Check for inline styles (performance)
        const inlineStyles = document.querySelectorAll("[style]");
        if (inlineStyles.length > 50) {
          this.report(
            "Excessive Inline Styles",
            {
              problem: `${inlineStyles.length} elements have inline style attributes.`,
              impact: "Increases HTML size. Harder to maintain and cache.",
              solution: "Move styles to external CSS files.",
            },
            "warning",
          );
        }
      },
    },

    printSummary() {
      console.log(
        "\n%c━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
        "color: #38bdf8; font-weight: bold;",
      );
      console.log(
        "%c📋 SEO AUDIT SUMMARY",
        "color: #38bdf8; font-weight: bold; font-size: 16px;",
      );
      console.log(
        "%c━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
        "color: #38bdf8; font-weight: bold;",
      );

      if (this.issues.length === 0 && this.warnings.length === 0) {
        console.log(
          "%c🎉 PERFECT! No SEO issues detected!",
          "color: #4ade80; font-weight: bold; font-size: 14px;",
        );
      } else {
        if (this.issues.length > 0) {
          console.log(
            `%c❌ ${this.issues.length} Critical Issue(s)`,
            "color: #f87171; font-weight: bold;",
          );
          this.issues.forEach((issue, i) => {
            console.log(`   ${i + 1}. ${issue.title}`);
          });
        }

        if (this.warnings.length > 0) {
          console.log(
            `%c⚠️  ${this.warnings.length} Warning(s)`,
            "color: #fbbf24; font-weight: bold;",
          );
          this.warnings.forEach((warning, i) => {
            console.log(`   ${i + 1}. ${warning.title}`);
          });
        }
      }

      console.log(
        "\n%c💡 Tip: Expand collapsed issues above for detailed fixes",
        "color: #94a3b8; font-style: italic;",
      );
      console.log(
        "%c━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n",
        "color: #38bdf8; font-weight: bold;",
      );
    },

    init() {
      console.clear();
      console.log(
        "%c🔍 COMPREHENSIVE SEO & PERFORMANCE LINTER",
        "background: #1e293b; color: #38bdf8; padding: 8px; font-weight: bold; font-size: 16px; border-radius: 4px;",
      );
      console.log(
        "%cScanning: Meta Tags • Mobile • Structure • Images • Links • Schema • Performance • Content • Technical",
        "color: #94a3b8; font-style: italic; margin-bottom: 10px;",
      );

      // Execute all audits
      Object.keys(this.audits).forEach((key) => this.audits[key].call(this));

      // Print summary at the end
      setTimeout(() => this.printSummary(), 1000);
    },
  };

  SEO_LINTER.init();
})();
