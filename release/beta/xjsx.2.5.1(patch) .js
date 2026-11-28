/* XJSX v 2.5.1 (patched) */

(function (window, exec) {
  var MICRO = 0xA;
  var METHOD = 0xB;
  var KEYWORD = 0xC;
  var FUNCTION = 0xD;
  var FKEYWORD = 0xE;
  var MKEYWORD = 0xF;
  var MMETHOD = 0x16;
  var VALID_IDENT = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/;

  var __core__ = {
    _observer:
      (window.MutationObserver &&
        function () {
          var lastChild;
          var lastDoc;
          var core = this;
          var n;
          var lc;
          var obs = new window.MutationObserver(function (e) {
            if (document.readyState === "complete") {
              obs.disconnect();
              core.XJSXLastProcessCallback();
            }

            (lastDoc && (lc = lastDoc)) ||
              ((lc = document.body) && (lastDoc = lc)) ||
              (lc = document.head || document.documentElement);

            while (lc && lc.lastChild) {
              lc = lc.lastChild;
            }

            if (lastChild && lastChild === lc) {
              return;
            }
            lastChild = lc;

            for (var i = 0; i < e.length; i++) {
              var record = e[i];

              for (var _i = 0; _i < record.addedNodes.length; _i++) {
                n = record.addedNodes[_i];

                !n.parentNode ||
                  n.fromXJSXCore ||
                  n.parentNode.removed ||
                  n.parentNode.disabled ||
                  (n.parentNode.fromXJSXCore && (n.fromXJSXCore = true)) ||
                  core.stage(n);
              }
            }
          });

          obs.observe(document, {
            childList: true,
            subtree: true,
          });

          function onLoad() {
            if (!core.resolved) {
              obs.disconnect();
              core.XJSXLastProcessCallback();
            }
            window.removeEventListener("load", onLoad);
          }
          window.addEventListener("load", onLoad);
        }) ||
      function () {
        console.warn("MutationObserver unavailable in this browser...");
        console.warn(
          'will now manually parse this document with the "onload" event.'
        );
        var doc = this.document;
        function onFallbackLoad() {
          __core__.XJSXCompiler(doc);
          window.removeEventListener("load", onFallbackLoad);
        }
        window.addEventListener("load", onFallbackLoad);
      },

    effect: {},
    createEffect: function (n, f) {
      "function" === typeof f && (__core__.effect[n] = f);
    },

    events: {},
    addEventListener: function (name, foo) {
      __core__.events[name] && foo(__core__.events[name]);
      window.addEventListener(name, foo);
    },
    removeEventListener: function (name, foo) {
      window.removeEventListener(name, foo);
    },
    dispatchEvent: function (name, data) {
      var evt = new CustomEvent(name, { detail: data });
      __core__.events[name] = evt;
      window.dispatchEvent(evt);
    },
    dispatcher: function (win, name) {
      win.dispatchEvent(new Event(name));
    },

    loop: function (v, foo, dly, node) {
      var self = {};
      dly = Number(dly) || 0;
      var _setTimeout = dly < 50 ? requestAnimationFrame : setTimeout;
      var i = 0;

      var _keys = function (e) {
        var k = [];
        for (var p in e) {
          k.push(p);
        }
        return k;
      };

      self.nm = function (s) {
        if (!node.isVisible()) {
          return;
        }
        if (i < v) {
          if (i === 0 || s !== true) {
            foo(i);
            i++;
            self.nm(true);
          } else {
            _setTimeout(self.nm, dly);
          }
        }
      };

      self.arr = function (s) {
        if (!node.isVisible()) {
          return;
        }
        if (i < v.length) {
          if (i === 0 || s !== true) {
            foo(v[i], i);
            i++;
            self.arr(true);
          } else {
            _setTimeout(self.arr, dly);
          }
        }
      };

      self.obj = function () {
        var keys = _keys(v);
        var key;
        var loop = function (s) {
          if (!node.isVisible()) {
            return;
          }
          if (i < keys.length) {
            key = keys[i];
            if (i === 0 || s !== true) {
              foo(v[key], key);
              i++;
              loop(true);
            } else {
              _setTimeout(loop, dly);
            }
          }
        };
        loop();
      };

      return self;
    },

    stage: function (e) {
      var currentProcess = this.getOnboardProcess();

      (e instanceof Comment &&
        e.data.search(/^\?[^\?][^]+[^\?]\?$/) === 0 &&
        !this.XJSXProcessor(e, currentProcess)) ||
        (currentProcess && currentProcess.nodes.append(e));
    },

    _XJSXSyntax: function (e) {
      return e.search(/^\?[^\?][^]+[^\?]\?$/) === 0 && this.mode[1];
    },

    XJSXSyntax: function (e) {
      return (
        e instanceof Comment &&
        e.data.search(/^\?[^\?][^]+[^\?]\?$/) === 0 &&
        this.mode[1]
      );
    },

    isKeyWord: function (e) {
      return (
        "string" === typeof e &&
        e.search(/^[a-z0-9]+([^]+[a-z0-9])?$/) === 0
      );
    },

    parseKeyWord: function (e) {
      e = e.trim();
      while (e[0] === "?") {
        e = e.substring(1);
      }
      while (e[e.length - 1] === "?") {
        e = e.substring(0, e.length - 1);
      }
      var keyword = "";

      while (e[0] !== ":" && e.length > 0) {
        keyword += e[0];
        e = e.substring(1);
      }
      e[0] === ":" && (e = e.substring(1));

      return [keyword.trim(), e];
    },

    parseParameter: function (_e, execFn) {
      _e = _e.split(";");
      (2 > _e.length && _e.push([])) ||
        (_e[_e.length - 1] = _e[_e.length - 1].split(","));

      return {
        arguments: _e.pop(),
        parameter: (execFn && execFn("[" + _e + "]")) || _e,
      };
    },

    domParser: function () {
      var d = __core__.domParser_node;
      d = (d && d.cloneNode(true)) || document.createElement("span");
      d.innerHTML = arguments[0];
      return d;
    },

    mode: ["embedded", "defined"],

    createModule: function (module) {
      if (!(module instanceof Array) || module.length < 1) {
        return console.error("createModule", "module could not be created", module);
      }

      if (!this.isKeyWord(module[0].keyword)) {
        return console.error("createModule", "invalid keyword", module[0].keyword, module);
      }

      if (
        this.modules[module[0].keyword] ||
        this.signedKeywords[module[0].keyword]
      ) {
        return console.error("createModule", "keyword already taken", module[0].keyword, module);
      }

      // Validate all sub-keywords before mutating registries
      for (var v = 1; v < module.length; v++) {
        if (!this.isKeyWord(module[v].keyword)) {
          return console.error("createModule", "invalid module name", module[v].keyword, module);
        }
        if (this.modules[module[v].keyword]) {
          console.warn("createModule", "keyword already taken", module[v].keyword, module);
        }
      }

      this.modules[module[0].keyword] = {
        operations: module,
        keywords: {},
        name: module[0].keyword,
      };

      for (var i = 1; i < module.length; i++) {
        this.modules[module[0].keyword].keywords[module[i].keyword] = i;
        this.signedKeywords[module[i].keyword] = module[0].keyword;
      }
    },

    // Eval / Exec Tree:
    // - eval()               -> branch child node (parent exec untouched)
    // - eval(code)           -> evaluate in place (0 new closures)
    // - eval(val, "varName") -> bind local var on THIS node
    // - eval(code, true)     -> evaluate and persist var/function on THIS node
    _eval: function (execFn) {
      return function () {
        if (arguments.length === 0) {
          return __core__._eval(execFn);
        }

        if (arguments.length >= 2) {
          if ("string" === typeof arguments[1]) {
            if (!VALID_IDENT.test(arguments[1])) {
              console.error("XJSX/eval", "invalid variable name", arguments[1]);
              return false;
            }
            var bound = execFn(arguments[0], arguments[1]);
            execFn = bound[1];
            return false;
          }
          if (arguments[1] === true && "string" === typeof arguments[0]) {
            var extended = execFn(arguments[0], true);
            execFn = extended[1];
            return extended[0];
          }
        }

        if ("string" === typeof arguments[0]) {
          return execFn(arguments[0])[0];
        }
      };
    },

    modules: {},
    moduleType: [KEYWORD, METHOD, FUNCTION],
    customTemplates: {},
    signedKeywords: {},
    moduleLength: 0,

    hasOnboardProcess: function () {
      return this.onboardProcesses.length > 0;
    },
    getOnboardProcess: function () {
      return this.onboardProcesses[this.onboardProcesses.length - 1] || null;
    },
    terminateCurrentProcess: function () {
      var cP = this.onboardProcesses[this.onboardProcesses.length - 1];
      cP && ((cP.isterminated = true), this.onboardProcesses.pop());
    },
    onboardProcesses: [],

    getPNextNode: function (p) {
      return (
        p && (p.nextSibling || (p.parentNode && this.getPNextNode(p.parentNode)))
      );
    },
    getNextNode: function (node) {
      return (
        node &&
        (node.firstChild ||
          node.nextSibling ||
          (node.parentNode && this.getPNextNode(node.parentNode)))
      );
    },

    createElement: function (name, trusted) {
      if ("string" === typeof name
