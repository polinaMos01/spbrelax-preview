"use strict";

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _classCallCheck(instance, Constructor) { if (!(instance instanceof Constructor)) { throw new TypeError("Cannot call a class as a function"); } }
function _defineProperties(target, props) { for (var i = 0; i < props.length; i++) { var descriptor = props[i]; descriptor.enumerable = descriptor.enumerable || false; descriptor.configurable = true; if ("value" in descriptor) descriptor.writable = true; Object.defineProperty(target, _toPropertyKey(descriptor.key), descriptor); } }
function _createClass(Constructor, protoProps, staticProps) { if (protoProps) _defineProperties(Constructor.prototype, protoProps); if (staticProps) _defineProperties(Constructor, staticProps); Object.defineProperty(Constructor, "prototype", { writable: false }); return Constructor; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : String(i); }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
var Modal = /*#__PURE__*/function () {
  function Modal(props) {
    _classCallCheck(this, Modal);
    var defaultConfig = {
      backscroll: true,
      linkAttrName: 'data-modal',
      closeOnOverlay: false,
      closeOnEsc: true,
      closeBtnAttrName: 'data-modal-close',
      catchFocus: false,
      fixedSelectors: '*[data-fixed]',
      beforeOpen: function beforeOpen() {},
      afterClose: function afterClose() {}
    };
    this.config = Object.assign(defaultConfig, props);
    if (this.config.linkAttrName) {
      this.init();
    }
    this._closeAfterTransition = this._closeAfterTransition.bind(this);
  }
  _createClass(Modal, [{
    key: "init",
    value: function init() {
      this.isOpened = false;
      this.openedWindow = false;
      this.starter = false;
      this._nextWindows = false;
      this._scrollPosition = 0;
      this._reopenTrigger = false;
      this._overlayChecker = false;
      this._isMoved = false;
      this._overlay;
      this._focusElements = ['a[href]', 'area[href]', 'input:not([disabled]):not([type="hidden"]):not([aria-hidden])', 'select:not([disabled]):not([aria-hidden])', 'textarea:not([disabled]):not([aria-hidden])', 'button:not([disabled]):not([aria-hidden])', 'iframe', 'object', 'embed', '[contenteditable]', '[tabindex]:not([tabindex^="-"])'];
      this._overlay = document.createElement('div');
      this._overlay.classList.add('modal-overlay');
      document.body.appendChild(this._overlay);
      this.eventsFeeler();
    }
  }, {
    key: "eventsFeeler",
    value: function eventsFeeler() {
      var _this = this;
      document.addEventListener('click', function (e) {
        var clickedlink = e.target.closest("[".concat(_this.config.linkAttrName, "]"));
        if (!_this._isMoved && clickedlink) {
          e.preventDefault();
          _this.starter = clickedlink;
          var targetSelector = _this.starter.getAttribute(_this.config.linkAttrName);
          _this._nextWindows = document.querySelector("[data-modal-id=\"".concat(targetSelector, "\"]"));
          _this.open();
          return;
        }
        if (e.target.closest("[".concat(_this.config.closeBtnAttrName, "]"))) {
          _this.close();
        }
      });
      if (this.config.closeOnOverlay) {
        document.addEventListener('mousedown', function (e) {
          if (_this._isMoved || !(e.target instanceof Element) || e.target.closest('.modal__container')) return;
          _this._overlayChecker = true;
        });
        document.addEventListener('mouseup', function (e) {
          if (!_this._isMoved && e.target instanceof Element && _this._overlayChecker && !e.target.closest('.modal__container')) {
            e.preventDefault();
            _this._overlayChecker = !_this._overlayChecker;
            _this.close();
            return;
          }
          _this._overlayChecker = false;
        });
      }
      window.addEventListener('keydown', function (e) {
        if (!_this._isMoved && _this.config.closeOnEsc && e.which === 27 && _this.isOpened) {
          e.preventDefault();
          _this.close();
          return;
        }
        if (!_this._isMoved && _this.config.catchFocus && e.which === 9 && _this.isOpened) {
          _this.focusCatcher(e);
        }
      });
    }
  }, {
    key: "open",
    value: function open(selector) {
      if (selector) {
        if (typeof selector === 'string') {
          this._nextWindows = document.querySelector(selector);
        } else {
          this._nextWindows = selector;
        }
        this.starter = 'default';
      }
      if (!this._nextWindows) {
        console.log('Warning: Modal selector is not found');
        return;
      }
      if (this.isOpened) {
        this._reopenTrigger = true;
        this.close();
        return;
      }
      this.openedWindow = this._nextWindows;
      this.config.beforeOpen(this);
      this._bodyScrollControl();
      this.openedWindow.classList.add('modal--active');
      this._overlay.classList.add('modal-overlay--showed');
      this.openedWindow.setAttribute('aria-hidden', 'false');
      if (this.config.catchFocus) this.focusControl();
      this.isOpened = true;
    }
  }, {
    key: "close",
    value: function close() {
      if (!this.isOpened) {
        return;
      }
      this.openedWindow.classList.add('modal--moved');
      this._isMoved = true;
      this.openedWindow.addEventListener('transitionend', this._closeAfterTransition);
      this.openedWindow.classList.remove('modal--active');
      if (!this._reopenTrigger) {
        this._overlay.classList.remove('modal-overlay--showed');
      }
    }
  }, {
    key: "_closeAfterTransition",
    value: function _closeAfterTransition() {
      this.openedWindow.classList.remove('modal--moved');
      this.openedWindow.removeEventListener('transitionend', this._closeAfterTransition);
      this._isMoved = false;
      this.openedWindow.setAttribute('aria-hidden', 'true');
      if (this.config.catchFocus) this.focusControl();
      this._bodyScrollControl();
      this.isOpened = false;
      this.openedWindow.scrollTop = 0;
      this.config.afterClose(this);
      if (this._reopenTrigger) {
        this._reopenTrigger = false;
        this.open();
      }
    }
  }, {
    key: "focusControl",
    value: function focusControl() {
      var nodes = this.openedWindow.querySelectorAll(this._focusElements);
      if (this.isOpened && this.starter) {
        this.starter.focus();
      } else if (nodes.length) nodes[0].focus();
    }
  }, {
    key: "focusCatcher",
    value: function focusCatcher(e) {
      var nodes = this.openedWindow.querySelectorAll(this._focusElements);
      var nodesArray = Array.prototype.slice.call(nodes);
      if (!this.openedWindow.contains(document.activeElement)) {
        nodesArray[0].focus();
        e.preventDefault();
      } else {
        var focusedItemIndex = nodesArray.indexOf(document.activeElement);
        if (e.shiftKey && focusedItemIndex === 0) {
          nodesArray[nodesArray.length - 1].focus();
          e.preventDefault();
        }
        if (!e.shiftKey && focusedItemIndex === nodesArray.length - 1) {
          nodesArray[0].focus();
          e.preventDefault();
        }
      }
    }
  }, {
    key: "_bodyScrollControl",
    value: function _bodyScrollControl() {
      if (!this.config.backscroll) return;
      var fixedSelectorsElems = document.querySelectorAll(this.config.fixedSelectors);
      var fixedSelectors = Array.prototype.slice.call(fixedSelectorsElems);
      var html = document.querySelector('.page-wrap');
      var header = document.querySelector('.header');
      if (this.isOpened === true) {
        html.classList.remove('modal-opened');
        html.style.paddingRight = '';
        header.style.left = '';
        fixedSelectors.forEach(function (el) {
          el.style.paddingRight = '';
        });
        window.scrollTo(0, this._scrollPosition);
        html.style.top = '';
        return;
      }
      this._scrollPosition = window.pageYOffset;
      var marginSize = window.innerWidth - html.clientWidth;
      html.style.top = "".concat(-this._scrollPosition, "px");
      if (marginSize) {
        html.style.paddingRight = "".concat(marginSize + 30, "px");
        header.style.left = "calc(50% - ".concat(marginSize / 2, "px)");
        fixedSelectors.forEach(function (el) {
          el.style.paddingRight = "".concat(parseInt(getComputedStyle(el).paddingRight, 10) + marginSize, "px");
        });
      }
      html.classList.add('modal-opened');
    }
  }]);
  return Modal;
}();