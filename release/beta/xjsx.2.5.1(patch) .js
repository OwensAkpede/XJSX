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
      if ("string" === typeof name) {
        name = document.createElement(name);
      } else {
        trusted = name;
        name = document.createTextNode("");
        name.process = {};
        name.process.nodes = this.XJSXNodeList(name);
        name._remove = name.remove;
        name.remove = function () {
          name.process.nodes.remove();
          name._remove();
        };
      }

      name.fromXJSXCore = trusted;
      return name;
    },

    execCallback: function (crt, opt, node) {
      if (crt.isDeadProcess && opt !== "onprogress") {
        return;
      }

      !opt && (opt = "callback");

      var foo = crt.callback[opt];
      if ("function" !== typeof foo) {
        return;
      }

      var instance = Object.create(crt);
      var o = this.CALLBACK_PROTOTYPE(
        instance,
        ("onend" === opt && "callback") || opt,
        node
      );

      o.__callback__ = foo;
      o.__callback__(
        instance.params[1],
        opt === "callback" &&
          instance.micro_callback &&
          instance.micro_callback(instance.micro_parameter, o)
      );

      instance.closed = true;
    },

    CALLBACK_PROTOTYPE: function (process, opt, node) {
      var core = this;
      var processProto = Object.getPrototypeOf(process);

      var _this = {
        parentParams: process.parentParams,
        isVisible: process.nodes.isVisible,
        eval: function () {
          if (arguments.length === 0) {
            return process.eval();
          }
          if (arguments.length >= 2) {
            return process.eval(arguments[0], arguments[1]);
          }
          return process.eval(arguments[0]);
        },
        forEach: function (foo) {
          if (process.closed) {
            return console.warn("process has ended ");
          }
          if ("function" !== typeof foo) {
            return console.error("parameter should be a function ");
          }

          opt === "callback" &&
            process.nodes.forEach(function (a) {
              foo(core.XJSXElement(a, process));
            });

          console.warn("this .forEach() method is deprecated");
        },
        global: process.global,
      };

      if (opt === "onprogress") {
        _this.appendTo = function (element) {
          element.appendChild(node.cloneNode(true));
        };
        _this.disable = function () {
          (!process.closed && (node.remove(), (node.disabled = true))) ||
            console.error("process has ended ");
        };
        _this.delete = function () {
          (!process.closed && (node.remove(), (node.removed = true))) ||
            console.error("process has ended ");
        };
      } else if (opt === "onload") {
        _this.killProcess = function () {
          processProto.isDeadProcess = true;
        };
      } else if (opt === "callback") {
        _this.appendAllTo = function (doc, cloned) {
          if (cloned) {
            process.nodes.forEach(function (n) {
              doc.appendChild(n.cloneNode(true));
            });
          } else {
            process.nodes.forEach(function (n) {
              doc.appendChild(n);
            });
            process.nodes.flush();
          }
        };
        _this.remove = process.remove;
        _this.removeAllNode = process.nodes.remove;
        _this._removeAllNode = function (foo) {
          process.nodes.forEach(function (n) {
            n.remove();
            "function" === typeof foo &&
              (foo(n),
              console.error("deprecated argument at removeAllNode() method", foo));
          });
          process.nodes.flush();
        };
        _this.flush = function () {
          process.nodes.flush();
        };
        _this.addChild = function (child, sub) {
          var pp = process;
          if (!sub) {
            while (pp.parentProcess) {
              pp = pp.parentProcess;
            }
          }
          pp = pp.nodes;

          if (child instanceof NodeList) {
            var _p = pp.me();
            while (child.length) {
              child[0].fromXJSXCore = true;
              pp.push(child[0]);
              _p.parentNode.insertBefore(child[0], _p);
            }
            return;
          } else if (child instanceof DocumentFragment) {
            for (var i = 0; i < child.childNodes.length; i++) {
              child.childNodes[i].fromXJSXCore = true;
              pp.push(child.childNodes[i]);
            }
          } else if (child instanceof Node) {
            pp.push(child);
          } else {
            pp.push((child = document.createTextNode(child)));
          }
          pp = pp.me();
          child.fromXJSXCore = true;
          pp.parentNode && pp.parentNode.insertBefore(child, pp);
        };
        _this.putChild = function (child, sub) {
          var pp = process;
          if (!sub) {
            while (pp.parentProcess) {
              pp = pp.parentProcess;
            }
          }
          pp = pp.nodes;
          pp.remove();
          pp.flush();

          if (child instanceof NodeList) {
            var _p = pp.me();
            while (child.length) {
              child[0].fromXJSXCore = true;
              pp.push(child[0]);
              _p.parentNode.insertBefore(child[0], _p);
            }
            return;
          } else if (child instanceof DocumentFragment) {
            for (var i = 0; i < child.childNodes.length; i++) {
              child.childNodes[i].fromXJSXCore = true;
              pp.push(child.childNodes[i]);
            }
          } else if (child instanceof Node) {
            pp.push(child);
          } else {
            pp.push((child = document.createTextNode(child)));
          }
          pp = pp.me();
          child.fromXJSXCore = true;
          pp.parentNode && pp.parentNode.insertBefore(child, pp);
        };
        _this.terminate = function () {
          (!process.closed && process.isterminated) ||
            (core.onboardProcesses.pop(), (processProto.isterminated = true)) ||
            console.error("process has ended ");
        };

        if (process.micro_callback) {
          _this.x_addChild = function (child) {
            var pp = process;
            while (pp.parentProcess) {
              pp = pp.parentProcess;
            }
            pp = pp.nodes;
            var n = pp.cut();
            if (child instanceof NodeList) {
              var _p = pp.me();
              while (child.length) {
                child[0].fromXJSXCore = true;
                pp.push(child[0]);
                _p.parentNode.insertBefore(child[0], _p);
              }
              return n;
            } else if (child instanceof DocumentFragment) {
              for (var i = 0; i < child.childNodes.length; i++) {
                child.childNodes[i].fromXJSXCore = true;
                pp.push(child.childNodes[i]);
              }
            } else if (child instanceof Node) {
              pp.push(child);
            } else {
              pp.push((child = document.createTextNode(child)));
            }
            pp = pp.me();
            child.fromXJSXCore = true;
            pp.parentNode && pp.parentNode.insertBefore(child, pp);
            return n;
          };
        }
      }

      return _this;
    },

    XJSXElement: function (node, process) {
      return {
        appendTo: function (doc, cloned) {
          if (cloned) {
            doc.appendChild(node.cloneNode(true));
          } else {
            doc.appendChild(node);
          }
        },
        remove: function () {
          if (process.closed) {
            return console.error("process has ended ");
          }
          node.remove();
        },
        getAllTextContent: function () {
          var txt = node.textContent;
          node.process &&
            node.process.nodes.forEach(function (e) {
              txt += e.textContent;
            });
          return txt;
        },
      };
    },

    XJSXTokenError: function (o) {
      o.node.remove();
      return (
        "Unexpected token '" +
        o.params[0] +
        "'.\n" +
        ((o.nextInLineProcess >= 1 &&
          "( " + o.currentProcess.parentParams.join(":") + " )...") ||
          "") +
        "( " +
        o.currentProcess.params.join(":") +
        " )..." +
        "( " +
        o.params.join(":") +
        " ) " +
        "... "
      );
    },

    XJSXNodeList: function (node) {
      var process = node.process;
      var nodes = [];
      var currentNodeParent;
      var core = this;

      var walkEach = function (a, f) {
        if (a instanceof Array) {
          for (var j = 0; j < a.length; j++) {
            walkEach(a[j], f);
          }
          return;
        } else if (a instanceof NodeList) {
          var len = a.length;
          for (var i = 0; i < len; i++) {
            if (len !== a.length) {
              i = 0;
              len = a.length;
            }
            f(a[i]);
          }
          return;
        }
        f(a);
        a.process &&
          a.process.nodes.forEach &&
          a.process.nodes.forEach(function (child) {
            walkEach(child, f);
          });
      };

      var self = {
        isVisible: function () {
          return (
            core.document.contains &&
            core.document.contains(node.parentElement || node)
          );
        },
        me: function () {
          return node;
        },
        flush: function () {
          nodes = [];
        },
        cut: function () {
          var n = nodes;
          nodes = [];
          return function () {
            for (var i = 0; i < n.length; i++) {
              var a = n[i];
              if (a instanceof Array) {
                for (var _i = 0; _i < a.length; _i++) {
                  a[_i].remove();
                }
                continue;
              } else if (a instanceof NodeList) {
                while (a.length > 0) {
                  a[a.length - 1].remove();
                }
                continue;
              }
              a.remove();
            }
            n = [];
          };
        },
        push: function (e) {
          nodes.push(e);
        },
        append: function (e) {
          if (
            currentNodeParent &&
            currentNodeParent.contains &&
            currentNodeParent.contains(e)
          ) {
            return;
          }
          currentNodeParent = e;

          !process._isDeadProcess &&
            core.execCallback(process, "onprogress", e);

          e.removed || (self.removed && !e.remove()) || nodes.push(e);
        },
        forEach: function (f) {
          if (process.closed) {
            console.error("process has ended ");
            return;
          }
          if ("function" !== typeof f) {
            console.error("parameter should be a function ");
            return;
          }
          for (var i = 0; i < nodes.length; i++) {
            walkEach(nodes[i], f);
          }
        },
        remove: function () {
          if (process.closed) {
            return console.error("process has ended ");
          }
          process.removed = self.removed = true;
          for (var i = 0; i < nodes.length; i++) {
            var a = nodes[i];
            if (a instanceof Array) {
              for (var _i = 0; _i < a.length; _i++) {
                a[_i].remove();
              }
              continue;
            } else if (a instanceof NodeList) {
              while (a.length > 0) {
                a[a.length - 1].remove();
              }
              continue;
            }
            a.remove();
          }
          nodes = [];
        },
        pop: function () {
          nodes.pop();
        },
      };

      return self;
    },

    XJSXMethodKeyword: function (e, execFn) {
      var process = e.process.nodes;
      return {
        eval: execFn,
        remove: e.remove,
        isVisible: process.isVisible,
        putChild: function (node) {
          process.remove();
          if (node instanceof NodeList) {
            while (node.length) {
              node[0].fromXJSXCore = true;
              process.push(node[0]);
              e.parentNode.insertBefore(node[0], e);
            }
            return;
          } else if (node instanceof DocumentFragment) {
            for (var i = 0; i < node.childNodes.length; i++) {
              node.childNodes[i].fromXJSXCore = true;
              process.push(node.childNodes[i]);
            }
          } else if (node instanceof Node) {
            process.push(node);
          } else {
            process.push((node = document.createTextNode(node)));
          }
          !node.fromXJSXCore && (node.fromXJSXCore = true);
          e.parentNode && e.parentNode.insertBefore(node, e);
        },
      };
    },

    XJSXLastProcessCallback: function () {
      this.resolved = true;

      while (this.onboardProcesses.length) {
        var top = this.onboardProcesses[this.onboardProcesses.length - 1];
        this.modules.end.operations[0].callback(void 0, top, this);
        if (this.onboardProcesses[this.onboardProcesses.length - 1] === top) {
          this.terminateCurrentProcess();
        }
      }

      this.timeStamp &&
        console.log(
          "onload: %dms",
          window.performance && performance.now() - this.timeStamp
        );
    },

    XJSXProcessor: function (e, currentProcess) {
      var params = this.parseKeyWord(e.data);
      var isNewProcess;
      var type;
      var isChildProcess;
      var module;

      (currentProcess &&
        currentProcess.module.keywords[params[0]] &&
        !(module = false)) ||
        (module = this.modules[params[0]]);

      module &&
        ((type = module.operations[0].type),
        (isNewProcess = !(type === MKEYWORD || type === MICRO)));

      if (type === MICRO) {
        e.remove();

        if (
          !currentProcess ||
          currentProcess._isDeadProcess ||
          currentProcess.type !== FUNCTION
        ) {
          console.error("MICRO_ERROR", params.join(":"));
          return;
        }

        currentProcess.micro_parameter = params[1];
        currentProcess.micro_callback = module.operations[0].callback;
        return;
      }

      !isNewProcess &&
        currentProcess &&
        (currentProcess.isDeadProcess = currentProcess._isDeadProcess);

      var shouldProcess =
        (!currentProcess && 1) || (!currentProcess.isDeadProcess && 1) || 0;

      if (module === false) {
        if (!shouldProcess) {
          currentProcess.nodes.append(e);
          return;
        }

        isChildProcess = true;
        var nextInLineProcess;
        var currentInLineProcess;

        module = currentProcess.module;
        type = currentProcess.type;

        (currentProcess.name === module.name && !(nextInLineProcess = 0)) ||
          (nextInLineProcess = module.keywords[currentProcess.name]);

        currentInLineProcess = module.keywords[params[0]];

        if (
          (type === KEYWORD && nextInLineProcess > currentInLineProcess) ||
          (type === FUNCTION && nextInLineProcess + 1 !== currentInLineProcess)
        ) {
          return console.error(
            this.XJSXTokenError({
              node: e,
              params: params,
              nextInLineProcess: nextInLineProcess,
              currentProcess: currentProcess,
            })
          );
        }

        this.execCallback(currentProcess);
        if (currentProcess.isterminated) {
          this.terminateCurrentProcess();
          return console.error(
            this.XJSXTokenError({
              node: e,
              params: params,
              nextInLineProcess: nextInLineProcess,
              currentProcess: currentProcess,
            })
          );
        } else {
          this.terminateCurrentProcess();
        }
      }

      if (shouldProcess) {
        var newNode = this.createElement(true);
        e.parentNode.insertBefore(newNode, e);
        e.remove();
        e = newNode;
      } else {
        e.process = {};
        e.process.nodes = {};
        e.process.nodes.append = currentProcess.nodes.append;
      }

      currentProcess &&
        !(shouldProcess && isChildProcess) &&
        !(shouldProcess && type === MKEYWORD) &&
        currentProcess.nodes.append(e);

      if (!module) {
        console.error(
          "Unexpected, missing or misspelled token '%s' (%s:%s)",
          params[0],
          params[0],
          params[1]
        );
        return;
      }

      if ((type === MMETHOD || type === METHOD) && !shouldProcess) {
        return;
      }

      if (type === MKEYWORD || type === MMETHOD) {
        e.remove();
        module.operations[0].callback &&
          module.operations[0].callback(params[1], currentProcess, this);
        return;
      } else if (type === METHOD) {
        var execFn = (currentProcess && currentProcess.eval) || this.eval;
        module.operations[0].callback &&
          module.operations[0].callback(
            params[1],
            this.XJSXMethodKeyword(e, execFn),
            execFn
          );
        return;
      }

      e.process.eval = shouldProcess
        ? (type === KEYWORD &&
            ((currentProcess && currentProcess.eval) || this.eval)) ||
          (FKEYWORD === type &&
            isChildProcess &&
            currentProcess &&
            currentProcess.eval) ||
          (currentProcess && currentProcess.eval()) ||
          this.eval()
        : (currentProcess && currentProcess.eval) || this.eval;

      Object.assign(e.process, {
        name: params[0],
        params: params,
        remove: e.remove,
        isterminated: void 0,
        isDeadProcess:
          (currentProcess && currentProcess.isDeadProcess) || void 0,
        _isDeadProcess:
          (currentProcess && currentProcess.isDeadProcess) || void 0,
        parentProcess: (!isNewProcess && currentProcess) || void 0,
        parentParams: (isNewProcess && params) || currentProcess.parentParams,
        global: (isNewProcess && {}) || currentProcess.global,
        module: module,
        type: module.operations[0].type,
        callback:
          module.operations[module.keywords[params[0]]] ||
          module.operations[0],
      });

      shouldProcess && this.execCallback(e.process, "onload");

      this.onboardProcesses.push(e.process);
    },

    XJSXCompiler: function (element, _exec) {
      var core = Object.create(__core__);
      core.document = element;
      core.onboardProcesses = [];
      core.eval = ("function" === typeof _exec && _exec) || __core__._eval(exec);

      var node = document
        .createTreeWalker(element, NodeFilter.SHOW_COMMENT, function (n) {
          return __core__._XJSXSyntax(n.data) && true;
        })
        .nextNode();

      var last = document
        .createTreeWalker(element, NodeFilter.SHOW_COMMENT, function (n) {
          return __core__._XJSXSyntax(n.data) && true;
        })
        .lastChild();

      var _n = node && (node.nextSibling || node.parentNode);

      while (node) {
        if (node === last) {
          core.stage(node);
          break;
        }

        core.stage(node);

        if (node.parentNode) {
          node = core.getNextNode(node);
          _n = core.getNextNode(node);
        } else {
          node = _n;
          _n =
            node &&
            (node.nextSibling || (node.parentNode && node.parentNode.nextSibling));
        }
      }

      core.document = document;
      core.XJSXLastProcessCallback();
      return element;
    },
  };

  /** end **/
  __core__.createModule([
    {
      keyword: "end",
      callback: function (e, currentProcess, core) {
        if (currentProcess) {
          if (!currentProcess.isDeadProcess) {
            core.execCallback(currentProcess);
            if (currentProcess.module.operations[0].onend) {
              currentProcess.callback = currentProcess.module.operations[0];
              core.execCallback(currentProcess, "onend");
            }
          }
          if (!currentProcess.isterminated) {
            core.terminateCurrentProcess();
          }
        } else {
          console.error("Unexpected token 'end'");
        }
      },
      type: MKEYWORD,
    },
  ]);

  if (!window.DISABLE_XJSX) {
    var rootCore = Object.create(__core__);
    rootCore.eval = __core__._eval(exec);
    rootCore.onboardProcesses = [];
    rootCore.document = document;
    rootCore._observer();
  }

  window.XJSX = {
    FUNCTION: 2,
    METHOD: 1,
    KEYWORD: 0,
    createEffect: __core__.createEffect,
    parseXJSXParameter: __core__.parseParameter,
    createTemplate: function (name, val) {
      var cust = __core__.customTemplates;
      return new Promise(function (res) {
        function check() {
          _i++;
          if (done && _i >= i) {
            res();
          }
        }
        var obj = {};
        if ("object" === typeof name) {
          obj = name;
        } else {
          obj[name] = val;
        }
        var i = 0;
        var _i = 0;
        var done;
        for (var key in obj) {
          i++;
          val = obj[key];
          delete obj[key];
          if (val instanceof Promise) {
            (function (k) {
              val.then(function (e) {
                cust[k] = e;
                check();
              });
              val.catch(function () {
                cust[k] = "";
                check();
              });
            })(key);
          } else {
            cust[key] = val;
            _i++;
          }
        }
        done = true;
        i++;
        check();
      });
    },
    customTemplates: __core__.customTemplates,
    getEffect: function (n) {
      return __core__.effect[n];
    },
    eval: __core__._eval(exec),
    domParser: __core__.domParser,
    dispatcher: __core__.dispatcher,
    event: {
      emit: __core__.dispatchEvent,
      on: __core__.addEventListener,
      off: __core__.removeEventListener,
      emitData: function (name, data) {
        __core__.dispatchEvent("data/" + name, data);
      },
    },
    parseElement: function (node, execFn) {
      (node instanceof Node &&
        __core__.XJSXCompiler(
          node,
          (window.eval === execFn &&
            !(console.warn(
              "parseElement",
              "second argument is not a valid instance"
            ),
            (execFn = void 0))) ||
            execFn
        )) ||
        console.error("XJSX/parse", "invalid argument", node);
    },
    createModule: function (name, type, obj) {
      if (!__core__.moduleType[type]) {
        return console.error("invalid value...");
      }
      var module = [
        {
          keyword: name,
          type: __core__.moduleType[type],
          onload: obj.onload,
          onprogress: obj.onprogress,
          callback: obj.callback,
        },
      ];

      type === 1 && (__core__.createModule(module), (module = void 0));
      return {
        append: function (subName, subObj) {
          if (!module) {
            return console.warn(
              "no need to panic...this is not an error",
              "module initialized already."
            );
          }
          module.push({
            keyword: subName,
            onload: subObj.onload,
            onprogress: subObj.onprogress,
            callback: subObj.callback,
          });
          return this;
        },
        end: function () {
          (module && !__core__.createModule(module)) ||
            console.warn(
              "no need to panic...this is not an error",
              "module initialized already."
            );
        },
      };
    },
    __createModule__: function () {
      __core__.createModule(arguments[0]);
    },
    __XJSXCORE__: function () {
      return __core__;
    },
  };

  !Node.prototype.remove &&
    (Node.prototype.remove = function () {
      this.parentNode && this.parentNode.removeChild(this);
    });

  !Node.prototype.contains &&
    (Node.prototype.contains = function (nd) {
      if (this === nd) {
        return true;
      }
      for (var i = 0; i < this.childNodes.length; i++) {
        if (
          this.childNodes[i] === nd ||
          (this.childNodes[i].contains && this.childNodes[i].contains(nd))
        ) {
          return true;
        }
      }
      return false;
    });

  !XMLHttpRequest.prototype.hasOwnProperty("response") &&
    Object.defineProperty(XMLHttpRequest.prototype, "response", {
      get: function () {
        return this.responseText || this.responseXML || "";
      },
    });
})(this || self, function () {
  return "string" === typeof arguments[1]
    ? [
        eval("var " + arguments[1] + "=arguments[0]"),
        eval("(" + arguments.callee + ")"),
        (arguments[0] = arguments[1] = void 0),
      ]
    : arguments[1] === true
    ? [
        eval(arguments[0], (arguments[0] = arguments[1] = void 0)),
        eval("(" + arguments.callee + ")"),
      ]
    : [eval(arguments[0], (arguments[0] = arguments[1] = void 0))];
});
