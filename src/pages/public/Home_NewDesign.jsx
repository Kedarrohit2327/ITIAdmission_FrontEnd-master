import { useState, useRef, useEffect } from "react";

/* ─── GLOBAL STYLES ─────────────────────────────────────── */
const G = `
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Playfair+Display:wght@700;800&display=swap');

*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth}
body{font-family:'Outfit',system-ui,sans-serif;background:#f5f4f0;color:#1c1c1e;-webkit-font-smoothing:antialiased}

::-webkit-scrollbar{width:5px;height:5px}
::-webkit-scrollbar-track{background:transparent}
::-webkit-scrollbar-thumb{background:#d0cec8;border-radius:5px}

.hide-sb::-webkit-scrollbar{display:none}
.hide-sb{scrollbar-width:none}

/* ── ACCESSIBILITY BAR ── */
.a11y{background:#0a0a14;color:rgba(255,255,255,.55);font-size:11px;letter-spacing:.03em}
.a11y-in{max-width:1280px;margin:0 auto;padding:0 24px;height:32px;display:flex;align-items:center;justify-content:space-between;gap:8px}
.a11y-left{display:flex;align-items:center;gap:10px}
.a11y-gov{display:flex;align-items:center;gap:6px;font-weight:600;color:rgba(255,255,255,.7)}
.a11y-flag{font-size:14px}
.a11y-right{display:flex;align-items:center}
.a11y-btn{background:none;border:none;color:rgba(255,255,255,.5);cursor:pointer;padding:0 9px;height:32px;font-size:11px;font-family:inherit;font-weight:600;border-left:1px solid rgba(255,255,255,.07);transition:color .15s,background .15s}
.a11y-btn:hover{color:#fff;background:rgba(255,255,255,.06)}
.a11y-sep{width:1px;height:14px;background:rgba(255,255,255,.12);flex-shrink:0}

/* ── HEADER ── */
.hdr{background:#fff;border-bottom:1px solid #ebe9e3}
.hdr-in{max-width:1280px;margin:0 auto;padding:14px 24px;display:flex;align-items:center;gap:18px}
.hdr-logos{display:flex;gap:10px;align-items:center;flex-shrink:0}
.hdr-seal{width:54px;height:54px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:24px;flex-shrink:0}
.hdr-divider{width:1px;height:40px;background:#e0ded8;flex-shrink:0}
.hdr-text{flex:1;min-width:0}
.hdr-dept{font-size:11px;font-weight:600;color:#8a8880;text-transform:uppercase;letter-spacing:.08em;margin-bottom:3px}
.hdr-name{font-family:'Playfair Display',Georgia,serif;font-size:clamp(15px,2.2vw,22px);font-weight:700;color:#1c1c1e;line-height:1.2}
.hdr-name-mr{font-size:11.5px;color:#6b6966;margin-top:2px;font-weight:400}
.hdr-actions{display:flex;align-items:center;gap:8px;flex-shrink:0}
.hdr-search{display:flex;align-items:center;gap:8px;background:#f5f4f0;border:1px solid #e0ded8;border-radius:8px;padding:8px 12px;cursor:text}
.hdr-search-icon{font-size:14px;color:#aaa}
.hdr-search-text{font-size:13px;color:#aaa;font-family:inherit}
.hdr-portal-btn{background:#1c1c1e;color:#fff;border:none;border-radius:8px;padding:9px 18px;font-size:13px;font-weight:600;cursor:pointer;font-family:inherit;white-space:nowrap;transition:background .15s}
.hdr-portal-btn:hover{background:#2d2d35}

/* ── NAV ── */
.nav{background:#1c1c1e;position:sticky;top:0;z-index:200}
.nav-in{max-width:1280px;margin:0 auto;display:flex;align-items:stretch;padding:0 24px}
.nav-items{display:flex;align-items:stretch;gap:0;flex:1}
.nav-item{position:relative}
.nav-btn{background:none;border:none;color:rgba(255,255,255,.75);font-size:13px;font-weight:500;font-family:inherit;cursor:pointer;padding:0 15px;height:46px;display:flex;align-items:center;gap:5px;white-space:nowrap;transition:color .15s,background .15s;border-bottom:2px solid transparent;letter-spacing:.01em}
.nav-btn:hover{color:#fff;background:rgba(255,255,255,.05)}
.nav-btn.act{color:#f4a535;border-bottom-color:#f4a535}
.nav-chevron{font-size:8px;opacity:.6;transition:transform .2s;margin-top:1px}
.nav-dd{position:absolute;top:calc(100% + 1px);left:0;min-width:200px;background:#fff;border-radius:0 0 12px 12px;box-shadow:0 16px 40px rgba(0,0,0,.15);border:1px solid #ebe9e3;border-top:2px solid #f4a535;overflow:hidden;animation:ddIn .15s ease-out;z-index:300}
.nav-dd-item{display:block;width:100%;padding:11px 16px;background:none;border:none;color:#444;font-size:13px;font-family:inherit;cursor:pointer;text-align:left;transition:background .12s,color .12s;border-bottom:1px solid #f5f4f0}
.nav-dd-item:last-child{border-bottom:none}
.nav-dd-item:hover{background:#fffbf2;color:#1c1c1e}
.ham{display:none;background:none;border:none;color:#fff;cursor:pointer;padding:0 16px;height:46px;font-size:20px;margin-left:auto}
.mob-menu{display:none;flex-direction:column;background:#1c1c1e;border-top:1px solid rgba(255,255,255,.07);animation:ddIn .2s ease-out}
.mob-menu.open{display:flex}
.mob-link{display:block;padding:13px 24px;color:rgba(255,255,255,.8);font-size:14px;font-weight:500;background:none;border:none;cursor:pointer;text-align:left;font-family:inherit;border-bottom:1px solid rgba(255,255,255,.05);transition:background .12s}
.mob-link:hover{background:rgba(255,255,255,.05);color:#fff}

/* ── TICKER ── */
.ticker{background:#fff;border-bottom:1px solid #ebe9e3;display:flex;align-items:center;overflow:hidden}
.ticker-pill{background:#f4a535;color:#fff;padding:0 16px;height:40px;display:flex;align-items:center;gap:7px;flex-shrink:0;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase}
.ticker-scroll{flex:1;overflow:hidden;cursor:default}
.ticker-inner{display:inline-flex;gap:56px;white-space:nowrap;animation:tickerAnim 36s linear infinite;color:#5c4a1e;font-size:13px;font-weight:500;padding:0 20px}
.ticker-item{display:flex;align-items:center;gap:8px}
.t-dot{width:5px;height:5px;border-radius:50%;background:#f4a535;flex-shrink:0}
.new-pill{background:#e53935;color:#fff;font-size:9px;font-weight:800;padding:2px 6px;border-radius:20px;text-transform:uppercase;letter-spacing:.05em;animation:blinkAnim 1.5s ease-in-out infinite}
.t-pause{background:#f4a535;color:#fff;border:none;height:40px;padding:0 14px;cursor:pointer;flex-shrink:0;font-size:14px;transition:background .15s}
.t-pause:hover{background:#d97706}

/* ── HERO BAND ── */
.hero{background:linear-gradient(135deg,#0a0a14 0%,#151528 45%,#1a1040 100%);padding:32px 24px 36px;position:relative;overflow:hidden}
.hero::before{content:'';position:absolute;inset:0;background:radial-gradient(ellipse at 75% 50%,rgba(244,165,53,.1) 0%,transparent 65%)}
.hero::after{content:'';position:absolute;bottom:0;left:0;right:0;height:1px;background:linear-gradient(90deg,transparent,rgba(244,165,53,.4),transparent)}
.hero-in{max-width:1280px;margin:0 auto;position:relative;z-index:1}
.stats-row{display:grid;grid-template-columns:repeat(4,1fr);gap:1px;background:rgba(255,255,255,.06);border-radius:14px;overflow:hidden;border:1px solid rgba(255,255,255,.08)}
.stat-box{background:rgba(255,255,255,.03);padding:22px 20px;text-align:center;transition:background .2s;cursor:default}
.stat-box:hover{background:rgba(255,255,255,.07)}
.stat-num{font-family:'Playfair Display',serif;font-size:36px;font-weight:700;color:#f4a535;line-height:1}
.stat-lbl{font-size:11px;color:rgba(255,255,255,.5);margin-top:5px;font-weight:500;letter-spacing:.05em;text-transform:uppercase}

/* ── BODY ── */
.body-wrap{max-width:1280px;margin:0 auto;padding:28px 24px}
.two-col{display:grid;grid-template-columns:1fr 320px;gap:24px;align-items:start}

/* ── NOTICES BOARD ── */
.nb{background:#fff;border-radius:16px;border:1px solid #ebe9e3;overflow:hidden;box-shadow:0 1px 12px rgba(0,0,0,.04)}
.nb-hdr{padding:14px 16px;border-bottom:1px solid #ebe9e3;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:nowrap;background:#fff;min-width:0}
.nb-hdr-left{display:flex;align-items:center;gap:8px;min-width:0;flex:1}
.nb-icon-wrap{width:34px;height:34px;border-radius:9px;background:#1c1c1e;display:flex;align-items:center;justify-content:center;font-size:16px;flex-shrink:0}
.nb-title{font-size:14px;font-weight:700;color:#1c1c1e;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nb-pause{background:#f5f4f0;border:1px solid #e0ded8;color:#666;border-radius:20px;padding:5px 12px;font-size:11px;font-weight:600;font-family:inherit;cursor:pointer;display:flex;align-items:center;gap:5px;transition:all .15s;white-space:nowrap;flex-shrink:0}
.nb-pause:hover{background:#ebe9e3;color:#1c1c1e}

/* tabs wrapper — positions scroll arrows */
.nb-tabs-wrap{position:relative;border-bottom:1px solid #ebe9e3;background:#faf9f7}
.nb-tabs{display:flex;overflow-x:auto;background:transparent;-webkit-overflow-scrolling:touch;scrollbar-width:none;transition:padding .2s}
.nb-tabs::-webkit-scrollbar{display:none}
/* two-row mode (15+ tabs) */
.nb-tabs.two-row{flex-wrap:wrap;overflow-x:visible}
.nb-tab{padding:10px 13px;background:none;border:none;font-size:12px;font-weight:600;font-family:inherit;cursor:pointer;color:#888;white-space:nowrap;border-bottom:2px solid transparent;transition:all .15s;flex-shrink:0;display:flex;align-items:center;gap:4px}
.nb-tab:hover{color:#1c1c1e;background:#f0efe9}
.nb-tab.act{color:#1c1c1e;border-bottom-color:#f4a535;background:#fff}
/* two-row active tab */
.nb-tabs.two-row .nb-tab.act{background:#fff5e0;border-bottom-color:#f4a535;border-radius:6px 6px 0 0}
/* scroll arrow buttons */
.nb-arr{position:absolute;top:0;bottom:0;width:34px;display:flex;align-items:center;justify-content:center;border:none;cursor:pointer;font-size:15px;font-weight:700;color:#555;z-index:4;transition:opacity .2s,background .15s}
.nb-arr-l{left:0;background:linear-gradient(to right,#faf9f7 60%,transparent)}
.nb-arr-r{right:0;background:linear-gradient(to left,#faf9f7 60%,transparent)}
.nb-arr:hover{color:#1c1c1e}
.nb-arr:disabled,.nb-arr[hidden]{opacity:0;pointer-events:none}

/* notices scroll */
.n-wrap{height:306px;overflow:hidden;position:relative}
.n-fade-t,.n-fade-b{position:absolute;left:0;right:0;height:32px;z-index:2;pointer-events:none}
.n-fade-t{top:0;background:linear-gradient(to bottom,#fff,transparent)}
.n-fade-b{bottom:0;background:linear-gradient(to top,#fff,transparent)}
.n-track{position:absolute;top:0;left:0;width:100%;animation:scrollUp 26s linear infinite}
.n-row{display:flex;align-items:flex-start;gap:12px;padding:13px 22px;border-bottom:1px solid #f5f4f0;transition:background .15s;cursor:default}
.n-row:hover{background:#faf9f7}
.n-dot{width:8px;height:8px;border-radius:50%;flex-shrink:0;margin-top:5px}
.n-body{flex:1;min-width:0}
.n-text{font-size:13.5px;color:#2c2c2e;line-height:1.5}
.n-meta{display:flex;align-items:center;gap:8px;margin-top:4px}
.n-date{font-size:11px;color:#aaa;font-weight:500}
.n-arr{font-size:15px;color:#ddd;flex-shrink:0;margin-top:3px}

/* download tab content */
.dl-body{padding:16px}
.dl-head{display:flex;align-items:center;gap:10px;margin-bottom:12px}
.dl-head-ico{font-size:20px}
.dl-head-title{font-size:14px;font-weight:700;color:#1c1c1e}
.dl-item{display:flex;align-items:center;gap:10px;padding:11px 12px;border-radius:10px;border:1px solid #ebe9e3;background:#faf9f7;margin-bottom:8px;cursor:pointer;transition:all .15s}
.dl-item:last-child{margin-bottom:0}
.dl-item:hover{background:#fff;border-color:#f4a535;box-shadow:0 2px 12px rgba(0,0,0,.06)}
.dl-item-ico{font-size:18px;flex-shrink:0}
.dl-item-name{flex:1;font-size:13px;color:#333;min-width:0;word-break:break-word;line-height:1.4}
.dl-type{font-size:10px;font-weight:700;color:#888;background:#eee;padding:2px 7px;border-radius:4px;flex-shrink:0;white-space:nowrap}
.dl-arr{font-size:13px;color:#ccc;flex-shrink:0}

/* ── RIGHT COL ── */
.right-col{display:flex;flex-direction:column;gap:20px}

/* Auth */
.auth{background:#fff;border-radius:16px;border:1px solid #ebe9e3;overflow:hidden;box-shadow:0 1px 12px rgba(0,0,0,.04)}
.auth-hdr{background:linear-gradient(135deg,#0a0a14,#1a1040);padding:24px 22px;text-align:center;position:relative}
.auth-hdr::after{content:'';position:absolute;bottom:-1px;left:0;right:0;height:22px;background:#fff;clip-path:ellipse(55% 100% at 50% 100%)}
.auth-avatar{width:58px;height:58px;border-radius:50%;background:rgba(255,255,255,.1);border:2px solid rgba(255,255,255,.2);margin:0 auto 10px;display:flex;align-items:center;justify-content:center;font-size:26px}
.auth-htitle{color:#fff;font-size:16px;font-weight:700;letter-spacing:.01em}
.auth-hsub{color:rgba(255,255,255,.5);font-size:11.5px;margin-top:3px}
.auth-body{padding:22px 20px 18px}
.auth-row{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px}
.auth-lbl{font-size:13px;color:#666;font-weight:500}
.auth-cta{padding:9px 22px;border-radius:22px;border:none;font-size:13px;font-weight:700;cursor:pointer;font-family:inherit;transition:all .18s;letter-spacing:.01em;white-space:nowrap}
.cta-g{background:#059669;color:#fff}
.cta-g:hover{background:#047857;transform:translateY(-1px);box-shadow:0 5px 14px rgba(5,150,105,.3)}
.cta-r{background:#e53935;color:#fff}
.cta-r:hover{background:#c62828;transform:translateY(-1px);box-shadow:0 5px 14px rgba(229,57,53,.3)}
.auth-div{height:1px;background:#f0efe9;margin:14px 0}
.auth-fgt{text-align:center;font-size:12px;color:#aaa}
.auth-fgt a{color:#1c1c1e;font-weight:600;text-decoration:none;border-bottom:1px dotted #aaa}
.auth-fgt a:hover{color:#f4a535;border-bottom-color:#f4a535}

/* Quick access */
.qa{background:#fff;border-radius:16px;border:1px solid #ebe9e3;overflow:hidden;box-shadow:0 1px 12px rgba(0,0,0,.04)}
.qa-hdr{background:linear-gradient(135deg,#f4a535,#e07b00);padding:14px 18px;display:flex;align-items:center;gap:9px}
.qa-title{color:#fff;font-size:14px;font-weight:700}
.qa-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:1px;background:#ebe9e3}
.qa-item{background:#fff;padding:16px 10px;display:flex;flex-direction:column;align-items:center;gap:6px;cursor:pointer;border:none;font-family:inherit;transition:background .15s}
.qa-item:hover{background:#fffbf2}
.qa-ico{font-size:22px}
.qa-lbl{font-size:11px;font-weight:600;color:#555;text-align:center;line-height:1.3}

/* Ministers */
.ministers{background:#fff;border-radius:16px;border:1px solid #ebe9e3;overflow:hidden;box-shadow:0 1px 12px rgba(0,0,0,.04);margin-top:24px}
.sec-hdr{padding:18px 22px;border-bottom:1px solid #ebe9e3;display:flex;align-items:center;gap:10px;background:#faf9f7}
.sec-hdr-icon{width:36px;height:36px;border-radius:9px;background:#1c1c1e;display:flex;align-items:center;justify-content:center;font-size:17px;flex-shrink:0}
.sec-hdr-title{font-size:15px;font-weight:700;color:#1c1c1e}
.min-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:1px;background:#ebe9e3}
.min-card{background:#fff;padding:24px 14px;text-align:center;cursor:default;transition:background .2s}
.min-card:hover{background:#faf9f7}
.min-ava{width:64px;height:64px;border-radius:50%;margin:0 auto 12px;display:flex;align-items:center;justify-content:center;font-size:28px;border:2px solid #ebe9e3}
.min-name{font-size:12.5px;font-weight:700;color:#1c1c1e;line-height:1.4}
.min-post{font-size:11px;color:#999;margin-top:3px;line-height:1.3}

/* ── FOOTER ── */
.footer{background:#0a0a14;color:rgba(255,255,255,.7);margin-top:48px}
.footer-band{height:3px;background:linear-gradient(90deg,#f4a535,#e07b00,#f4a535)}
.footer-body{max-width:1280px;margin:0 auto;padding:40px 24px 32px;display:grid;grid-template-columns:1.6fr 1fr 1fr;gap:36px}
.footer-brand-logo{display:flex;align-items:center;gap:12px;margin-bottom:14px}
.footer-seal{width:44px;height:44px;border-radius:9px;background:rgba(255,255,255,.08);display:flex;align-items:center;justify-content:center;font-size:20px}
.footer-bname{font-size:14px;font-weight:700;color:#fff;line-height:1.3}
.footer-bsub{font-size:10px;color:rgba(255,255,255,.35);margin-top:2px;letter-spacing:.03em}
.footer-desc{font-size:12.5px;line-height:1.9;color:rgba(255,255,255,.45)}
.footer-col-hd{font-size:10.5px;font-weight:700;text-transform:uppercase;letter-spacing:.1em;color:rgba(255,255,255,.35);margin-bottom:14px}
.footer-lnk{display:flex;align-items:center;gap:7px;font-size:12.5px;color:rgba(255,255,255,.6);margin-bottom:9px;cursor:pointer;background:none;border:none;font-family:inherit;text-align:left;transition:color .15s;padding:0}
.footer-lnk::before{content:'›';font-size:14px;color:#f4a535;opacity:.7;flex-shrink:0}
.footer-lnk:hover{color:#fff}
.footer-contact-row{display:flex;align-items:flex-start;gap:9px;font-size:12.5px;color:rgba(255,255,255,.55);margin-bottom:10px;line-height:1.5}
.footer-ci{font-size:14px;flex-shrink:0;margin-top:1px}
.footer-bottom{border-top:1px solid rgba(255,255,255,.06);padding:14px 24px}
.footer-bottom-in{max-width:1280px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px}
.footer-copy{font-size:11px;color:rgba(255,255,255,.3)}
.footer-status{display:flex;align-items:center;gap:6px;font-size:11px;color:rgba(255,255,255,.3)}
.status-dot{width:6px;height:6px;border-radius:50%;background:#22c55e;animation:pulse 2s ease-in-out infinite}

/* ── ANIMATIONS ── */
@keyframes tickerAnim{from{transform:translateX(0)}to{transform:translateX(-50%)}}
@keyframes scrollUp   {from{transform:translateY(0)}to{transform:translateY(-50%)}}
@keyframes ddIn       {from{opacity:0;transform:translateY(-5px)}to{opacity:1;transform:translateY(0)}}
@keyframes blinkAnim  {0%,100%{opacity:1}50%{opacity:.2}}
@keyframes pulse      {0%,100%{opacity:1;transform:scale(1)}50%{opacity:.6;transform:scale(.85)}}
@keyframes fadeUp     {from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}

/* ── RESPONSIVE ── */
@media(max-width:960px){
  .two-col{grid-template-columns:1fr}
  .right-col{display:grid;grid-template-columns:1fr 1fr;gap:20px}
  .min-grid{grid-template-columns:repeat(2,1fr)}
  .footer-body{grid-template-columns:1fr 1fr;gap:24px}
  .stats-row{grid-template-columns:repeat(2,1fr)}
}
@media(max-width:640px){
  .a11y-left span{display:none}
  .nav-items .nav-item{display:none}
  .ham{display:flex;align-items:center}
  .hdr-in{gap:12px;padding:12px 16px}
  .hdr-seal{width:44px;height:44px;font-size:20px}
  .hdr-actions{display:none}
  .hero{padding:20px 16px 24px}
  .stats-row{grid-template-columns:repeat(2,1fr)}
  .stat-num{font-size:26px}
  .body-wrap{padding:18px 14px}
  .right-col{display:flex;flex-direction:column}
  .min-grid{grid-template-columns:repeat(2,1fr)}
  .footer-body{grid-template-columns:1fr;gap:20px;padding:28px 16px 24px}
  .qa-grid{grid-template-columns:repeat(3,1fr)}
  .footer-bottom{padding:14px 16px}
  .hdr-divider{display:none}
  .hdr-name{font-size:13.5px}
  .a11y-in{padding:0 14px}

  /* Notices, Downloads & Resources – mobile fixes */
  .nb{border-radius:12px}
  .nb-hdr{padding:12px 14px}
  .nb-title{font-size:13px}
  .nb-tabs{padding-bottom:1px}
  .nb-tab{padding:9px 11px;font-size:11px;gap:3px}
  .nb-arr{width:28px;font-size:13px}
  .dl-body{padding:14px 12px}
  .dl-item{padding:10px 10px;gap:8px}
  .dl-item-name{font-size:12.5px}
  .n-row{padding:11px 14px;gap:10px}
  .n-text{font-size:13px}
}
`;

/* ─── DATA ───────────────────────────────────────────── */
const MENU = [
    { label: "Home" },
    { label: "About", ch: ["Overview", "History", "Vision & Mission", "Board of Directors"] },
    { label: "Admissions", ch: ["New Registration", "Apply Online", "Eligibility", "Track Status"] },
    { label: "Results" },
    { label: "Downloads" },
    { label: "Grievances" },
    { label: "Contact" },
];

const TICKER_ITEMS = [
    { text: "Online applications for 2026 admissions are now open", isNew: true },
    { text: "Last date for form submission: 25 February 2026", isNew: true },
    { text: "Phase I merit list has been published — check the portal", isNew: true },
    { text: "Helpline available Monday to Saturday, 10 AM – 6 PM", isNew: false },
    { text: "Document verification window extended till 15 March", isNew: false },
];

const NOTICES = [
    { text: "New admission guidelines released for academic year 2026.", date: "05 Mar 2026", isNew: true },
    { text: "Scheduled portal maintenance — Sunday 2 AM to 5 AM.", date: "04 Mar 2026", isNew: true },
    { text: "Application deadline extended for all reserved categories.", date: "01 Mar 2026", isNew: false },
    { text: "Result verification process started for the 2025 batch.", date: "28 Feb 2026", isNew: false },
    { text: "Document re-upload window opened for incomplete applications.", date: "25 Feb 2026", isNew: false },
    { text: "Revised helpdesk schedule released for public holidays.", date: "20 Feb 2026", isNew: false },
    { text: "Online payment module upgraded — faster, more secure.", date: "18 Feb 2026", isNew: false },
    { text: "Phase I merit list available. Login to check your status.", date: "15 Feb 2026", isNew: false },
];

const DL_TABS = [
    { id: "manuals", ico: "📘", label: "User Manuals", items: [{ n: "Candidate Manual (English)", t: "PDF" }, { n: "Candidate Manual (Marathi)", t: "PDF" }, { n: "Admin User Guide", t: "PDF" }] },
    { id: "notifs", ico: "🔔", label: "Notifications", items: [{ n: "Official Notification 2026", t: "PDF" }, { n: "Corrigendum — 12 Jan 2026", t: "PDF" }] },
    { id: "websites", ico: "🌐", label: "Websites", items: [{ n: "Maharashtra Gov Portal", t: "Link" }, { n: "NIC India Portal", t: "Link" }, { n: "Directorate of Technical Education", t: "Link" }] },
    { id: "acts", ico: "⚖️", label: "Acts & Rules", items: [{ n: "MH Technical Education Act 1997", t: "PDF" }, { n: "Government Resolution — Mar 2024", t: "PDF" }] },
    { id: "orders", ico: "📋", label: "Orders", items: [{ n: "Approval Order 2025–26", t: "PDF" }, { n: "Previous Year Orders Archive", t: "ZIP" }] },
    { id: "results", ico: "📊", label: "Results", items: [{ n: "Final Merit List 2025–26", t: "PDF" }, { n: "Phase II Results", t: "PDF" }, { n: "Supplementary Results", t: "PDF" }] },
    { id: "syllabus", ico: "📚", label: "Syllabus", items: [{ n: "Syllabus 2025–26 (All Courses)", t: "PDF" }, { n: "Revised Syllabus — IT Trades", t: "PDF" }] },
    { id: "timetable", ico: "🗓️", label: "Time Table", items: [{ n: "Examination Schedule 2026", t: "PDF" }, { n: "Practical Exam Dates", t: "PDF" }] },
    { id: "hallticket", ico: "🎫", label: "Hall Tickets", items: [{ n: "Download Hall Ticket (Theory)", t: "PDF" }, { n: "Download Hall Ticket (Practical)", t: "PDF" }] },
    { id: "circular", ico: "📣", label: "Circulars", items: [{ n: "Circular No. 12 / 2026", t: "PDF" }, { n: "Circular No. 11 / 2026", t: "PDF" }, { n: "Archive — All Circulars", t: "ZIP" }] },
    { id: "forms", ico: "📝", label: "Forms", items: [{ n: "Application Form (Fresh)", t: "PDF" }, { n: "TC Request Form", t: "PDF" }, { n: "Migration Form", t: "PDF" }] },
    { id: "rti", ico: "⚖️", label: "RTI", items: [{ n: "RTI Application Form", t: "PDF" }, { n: "PIO Details", t: "PDF" }] },
    { id: "tender", ico: "💼", label: "Tenders", items: [{ n: "Tender Notice — March 2026", t: "PDF" }, { n: "EOI Document", t: "PDF" }] },
    { id: "gallery", ico: "🖼️", label: "Gallery", items: [{ n: "Annual Day 2025 Photos", t: "Link" }, { n: "Skill Fair 2025", t: "Link" }] },
];

const QUICK = [
    { ico: "📝", lbl: "Apply Online" }, { ico: "🔍", lbl: "Track Status" },
    { ico: "📄", lbl: "Hall Ticket" }, { ico: "📊", lbl: "Results" },
    { ico: "💬", lbl: "Grievance" }, { ico: "📞", lbl: "Helpdesk" },
];

const MINISTERS = [
    { name: "Shri. Devendra Fadnavis", post: "Chief Minister, Maharashtra", ico: "👨‍💼", bg: "#fefce8" },
    { name: "Shri. Eknath Shinde", post: "Deputy Chief Minister", ico: "🤝", bg: "#f0fdf4" },
    { name: "Shri. Ajit Pawar", post: "Deputy Chief Minister", ico: "🏛️", bg: "#eff6ff" },
    { name: "Shri. M. P. Lodha", post: "Minister, Skill Development", ico: "🎓", bg: "#fdf4ff" },
];

/* ─── COMPONENT ─────────────────────────────────────── */
export default function Home() {
    const [navOpen, setNavOpen] = useState(false);
    const [dd, setDd] = useState(null);
    const [activeNav, setActiveNav] = useState("Home");
    const [tab, setTab] = useState("notices");
    const [nPaused, setNPaused] = useState(false);
    const [tPaused, setTPaused] = useState(false);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(false);
    const [twoRow, setTwoRow] = useState(false);
    const nRef = useRef(null);
    const tRef = useRef(null);
    const tabsRef = useRef(null);

    const ALL_TABS = [{ id: "notices", ico: "📢", label: "Notices" }, ...DL_TABS];
    const TWO_ROW_THRESHOLD = 15;

    const updateArrows = () => {
        const el = tabsRef.current;
        if (!el || twoRow) return;
        setCanScrollLeft(el.scrollLeft > 4);
        setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    };

    useEffect(() => {
        setTwoRow(ALL_TABS.length >= TWO_ROW_THRESHOLD);
    }, []);

    useEffect(() => {
        const el = tabsRef.current;
        if (!el || twoRow) return;
        updateArrows();
        el.addEventListener("scroll", updateArrows, { passive: true });
        const ro = new ResizeObserver(updateArrows);
        ro.observe(el);
        return () => { el.removeEventListener("scroll", updateArrows); ro.disconnect(); };
    }, [twoRow]);

    const scrollTabs = (dir) => {
        const el = tabsRef.current;
        if (el) el.scrollBy({ left: dir * 160, behavior: "smooth" });
    };

    useEffect(() => {
        if (nRef.current) nRef.current.style.animationPlayState = nPaused ? "paused" : "running";
    }, [nPaused]);
    useEffect(() => {
        if (tRef.current) tRef.current.style.animationPlayState = tPaused ? "paused" : "running";
    }, [tPaused]);

    const activeTab = DL_TABS.find(t => t.id === tab);

    return (
        <>
            <style>{G}</style>
            <div style={{ fontFamily: "'Outfit',system-ui,sans-serif", background: "#f5f4f0", minHeight: "100vh" }}>

                {/* ── ACCESSIBILITY BAR ── */}
                <div className="a11y">
                    <div className="a11y-in">
                        <div className="a11y-left">
                            <div className="a11y-gov">
                                <span className="a11y-flag">🇮🇳</span>
                                <span>Government of Maharashtra, India</span>
                            </div>
                        </div>
                        <div className="a11y-right">
                            {["Skip to Content", "A−", "A", "A+", "English", "मराठी"].map(b => (
                                <button key={b} className="a11y-btn">{b}</button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* ── HEADER ── */}
                <header className="hdr">
                    <div className="hdr-in">
                        <div className="hdr-logos">
                            <div className="hdr-seal" style={{ background: "#0a0a14" }}>🇮🇳</div>
                            <div className="hdr-seal" style={{ background: "#f97316" }}>🦁</div>
                        </div>
                        <div className="hdr-divider" />
                        <div className="hdr-text">
                            <div className="hdr-dept">Government of Maharashtra · Skill &amp; Vocational Education</div>
                            <div className="hdr-name">Maharashtra State Board of Skill, Vocational Education &amp; Training</div>
                            <div className="hdr-name-mr">महाराष्ट्र राज्य कौशल्य, व्यावसायिक शिक्षण व प्रशिक्षण मंडळ</div>
                        </div>
                        <div className="hdr-actions">
                            <div className="hdr-search">
                                <span className="hdr-search-icon">🔍</span>
                                <span className="hdr-search-text">Search portal…</span>
                            </div>
                            <button className="hdr-portal-btn">My Portal</button>
                        </div>
                    </div>
                </header>

                {/* ── NAVBAR ── */}
                <nav className="nav">
                    <div className="nav-in">
                        <div className="nav-items">
                            {MENU.map(item => (
                                <div key={item.label} className="nav-item"
                                    onMouseEnter={() => item.ch && setDd(item.label)}
                                    onMouseLeave={() => setDd(null)}>
                                    <button
                                        className={`nav-btn${activeNav === item.label ? " act" : ""}`}
                                        onClick={() => { setActiveNav(item.label); if (!item.ch) setDd(null); }}>
                                        {item.label}
                                        {item.ch && <span className="nav-chevron">{dd === item.label ? "▲" : "▼"}</span>}
                                    </button>
                                    {item.ch && dd === item.label && (
                                        <div className="nav-dd">
                                            {item.ch.map(c => (
                                                <button key={c} className="nav-dd-item"
                                                    onClick={() => { setActiveNav(item.label); setDd(null); }}>{c}</button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                        <button className="ham" onClick={() => setNavOpen(o => !o)}>
                            {navOpen ? "✕" : "☰"}
                        </button>
                    </div>
                    <div className={`mob-menu${navOpen ? " open" : ""}`}>
                        {MENU.map(item => (
                            <button key={item.label} className="mob-link"
                                onClick={() => { setActiveNav(item.label); setNavOpen(false); }}>
                                {item.label}
                            </button>
                        ))}
                    </div>
                </nav>

                {/* ── TICKER ── */}
                <div className="ticker">
                    <div className="ticker-pill">
                        <span>📢</span> Updates
                    </div>
                    <div className="ticker-scroll"
                        onMouseEnter={() => setTPaused(true)}
                        onMouseLeave={() => setTPaused(false)}>
                        <div ref={tRef} className="ticker-inner">
                            {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
                                <span key={i} className="ticker-item">
                                    <span className="t-dot" />
                                    {item.text}
                                    {item.isNew && <span className="new-pill">New</span>}
                                </span>
                            ))}
                        </div>
                    </div>
                    <button className="t-pause" onClick={() => setTPaused(p => !p)}>
                        {tPaused ? "▶" : "⏸"}
                    </button>
                </div>

                {/* ── HERO STATS ── */}
                {/* <div className="hero">
                    <div className="hero-in">
                        <div className="stats-row">
                            {[
                                { num: "2.4L+", lbl: "Registered Students" },
                                { num: "890+", lbl: "Partner Institutions" },
                                { num: "142", lbl: "Skill Courses" },
                                { num: "98%", lbl: "Placement Success" },
                            ].map(s => (
                                <div key={s.lbl} className="stat-box">
                                    <div className="stat-num">{s.num}</div>
                                    <div className="stat-lbl">{s.lbl}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div> */}

                {/* ── BODY ── */}
                <div className="body-wrap">
                    <div className="two-col">

                        {/* NOTICES BOARD */}
                        <div className="nb">
                            <div className="nb-hdr">
                                <div className="nb-hdr-left">
                                    <div className="nb-icon-wrap">🔔</div>
                                    <div className="nb-title">Notices, Downloads &amp; Resources</div>
                                </div>
                                {tab === "notices" && (
                                    <button className="nb-pause" onClick={() => setNPaused(p => !p)}>
                                        {nPaused ? "▶ Resume" : "⏸ Pause"}
                                    </button>
                                )}
                            </div>

                            {/* Tabs */}
                            <div className="nb-tabs-wrap">
                                {!twoRow && canScrollLeft && (
                                    <button className="nb-arr nb-arr-l" onClick={() => scrollTabs(-1)} aria-label="Scroll tabs left">‹</button>
                                )}
                                <div
                                    ref={tabsRef}
                                    className={`nb-tabs${twoRow ? " two-row" : ""}`}
                                    style={!twoRow ? { paddingLeft: canScrollLeft ? 34 : 0, paddingRight: canScrollRight ? 34 : 0 } : {}}
                                >
                                    {ALL_TABS.map(t => (
                                        <button
                                            key={t.id}
                                            className={`nb-tab${tab === t.id ? " act" : ""}`}
                                            onClick={() => setTab(t.id)}
                                        >
                                            {t.ico} {t.label}
                                        </button>
                                    ))}
                                </div>
                                {!twoRow && canScrollRight && (
                                    <button className="nb-arr nb-arr-r" onClick={() => scrollTabs(1)} aria-label="Scroll tabs right">›</button>
                                )}
                            </div>

                            {/* Notices content */}
                            {tab === "notices" && (
                                <div className="n-wrap"
                                    onMouseEnter={() => setNPaused(true)}
                                    onMouseLeave={() => setNPaused(false)}
                                    onTouchStart={() => setNPaused(true)}
                                    onTouchEnd={() => setNPaused(false)}>
                                    <div className="n-fade-t" />
                                    <div className="n-fade-b" />
                                    <div ref={nRef} className="n-track">
                                        {[...NOTICES, ...NOTICES].map((n, i) => (
                                            <div key={i} className="n-row">
                                                <div className="n-dot"
                                                    style={{ background: n.isNew ? "#e53935" : "#d0cec8" }} />
                                                <div className="n-body">
                                                    <div className="n-text" style={{ fontWeight: n.isNew ? 600 : 400 }}>{n.text}</div>
                                                    <div className="n-meta">
                                                        <span className="n-date">{n.date}</span>
                                                        {n.isNew && <span className="new-pill">New</span>}
                                                    </div>
                                                </div>
                                                <span className="n-arr">›</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Download content */}
                            {tab !== "notices" && activeTab && (
                                <div className="dl-body">
                                    <div className="dl-head">
                                        <span className="dl-head-ico">{activeTab.ico}</span>
                                        <span className="dl-head-title">{activeTab.label}</span>
                                    </div>
                                    {activeTab.items.map((item, i) => (
                                        <div key={i} className="dl-item">
                                            <span className="dl-item-ico">
                                                {item.t === "PDF" ? "📄" : item.t === "Link" ? "🔗" : "📦"}
                                            </span>
                                            <span className="dl-item-name">{item.n}</span>
                                            <span className="dl-type">{item.t}</span>
                                            <span className="dl-arr">›</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* RIGHT COL */}
                        <div className="right-col">

                            {/* AUTH */}
                            <div className="auth">
                                <div className="auth-hdr">
                                    <div className="auth-avatar">👤</div>
                                    <div className="auth-htitle">Candidate Portal</div>
                                    <div className="auth-hsub">Sign in to access your dashboard</div>
                                </div>
                                <div className="auth-body">
                                    <div className="auth-row">
                                        <span className="auth-lbl">Existing user?</span>
                                        <button className="auth-cta cta-g">Sign In →</button>
                                    </div>
                                    <div className="auth-row">
                                        <span className="auth-lbl">New applicant?</span>
                                        <button className="auth-cta cta-r">Register Free</button>
                                    </div>
                                    <div className="auth-div" />
                                    <div className="auth-fgt">Forgot password? <a href="#">Reset here</a></div>
                                </div>
                            </div>

                            {/* QUICK ACCESS */}
                            <div className="qa">
                                <div className="qa-hdr">
                                    <span style={{ fontSize: 16 }}>⚡</span>
                                    <span className="qa-title">Quick Access</span>
                                </div>
                                <div className="qa-grid">
                                    {QUICK.map(q => (
                                        <button key={q.lbl} className="qa-item">
                                            <span className="qa-ico">{q.ico}</span>
                                            <span className="qa-lbl">{q.lbl}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                        </div>
                    </div>

                    {/* MINISTERS */}
                    <div className="ministers">
                        <div className="sec-hdr">
                            <div className="sec-hdr-icon">🏛️</div>
                            <div className="sec-hdr-title">Leadership &amp; Ministers</div>
                        </div>
                        <div className="min-grid">
                            {MINISTERS.map((m, i) => (
                                <div key={i} className="min-card">
                                    <div className="min-ava" style={{ background: m.bg }}>{m.ico}</div>
                                    <div className="min-name">{m.name}</div>
                                    <div className="min-post">{m.post}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* ── FOOTER ── */}
                <footer className="footer">
                    <div className="footer-band" />
                    <div className="footer-body">
                        <div>
                            <div className="footer-brand-logo">
                                <div className="footer-seal">🏛️</div>
                                <div>
                                    <div className="footer-bname">MSBSVET</div>
                                    <div className="footer-bsub">Maharashtra State Board of Skill, Vocational Education &amp; Training</div>
                                </div>
                            </div>
                            <p className="footer-desc">
                                Empowering Maharashtra's youth through quality skill education,
                                industry-aligned certification, and vocational training programmes
                                since 1997.
                            </p>
                        </div>
                        <div>
                            <div className="footer-col-hd">Important Links</div>
                            {["About Us", "Admissions Portal", "Results", "Downloads", "RTI", "Grievance Cell"].map(l => (
                                <button key={l} className="footer-lnk">{l}</button>
                            ))}
                        </div>
                        <div>
                            <div className="footer-col-hd">Contact</div>
                            <div className="footer-contact-row"><span className="footer-ci">📍</span>3rd Floor, New Administrative Building, Opp. Council Hall, Pune – 411 001</div>
                            <div className="footer-contact-row"><span className="footer-ci">📞</span>020-25503595</div>
                            <div className="footer-contact-row"><span className="footer-ci">✉️</span>info@msbsvet.maharashtra.gov.in</div>
                            <div className="footer-contact-row"><span className="footer-ci">🕐</span>Mon – Sat, 10:00 AM to 6:00 PM</div>
                        </div>
                    </div>
                    <div className="footer-bottom">
                        <div className="footer-bottom-in">
                            <span className="footer-copy">© 2026 Maharashtra State Board of Skill, Vocational Education &amp; Training. All rights reserved.</span>
                            <div className="footer-status">
                                <div className="status-dot" />
                                All systems operational
                            </div>
                        </div>
                    </div>
                </footer>

            </div>
        </>
    );
}