---
title: "Strata: A Native Rust Take on the GNOME Desktop"
description: "A Rust remake of GNOME Shell and its Wayland compositor, built to keep GNOME's interaction design while making rendering, input, and frame pacing easier to measure and reason about."
date: "2026-12-02"
tags: [Rust, Linux, GNOME, Wayland]
status: Prototype
art: code
drawing: strata
category: Desktop systems
featured: false
draft: false
sample: false
---

## Why I started it

I started with a question: how hard would it be to get the parts of GNOME Shell I like without being locked into its current implementation? I wanted the same desktop experience by default, not a new workflow I would have to learn just to get better performance. The overview, workspace navigation, app grid, search, panel, and Quick Settings are worth keeping. So are the spacing, animation timing, and little interaction details that make them feel like GNOME rather than a theme applied to a different desktop.

I first looked at the smaller changes: could GNOME Shell be moved off Mutter, and would replacing GJS on the shell side make a meaningful difference? That led to the larger experiment: build the shell and Wayland compositor together in Rust and find out which parts of the stack actually cost time. Rust gives me control over the implementation, but rewriting something in Rust is not, by itself, a performance result. I am more interested in whether drawing, input, animations, and window presentation can avoid doing unnecessary work or waiting on unrelated parts of the shell.

## What I wanted to preserve

- **GNOME-like behavior and appearance out of the box.** Match individual components instead of settling for a generally similar look. Compare layout, spacing, rounded corners, typography, focus, animation, and interaction states, including at fractional scales. The goal is visual and behavioral parity where it matters, not compatibility with GNOME's internals.
- **A native implementation, not a web UI.** I wanted to translate the values and effects behind the reference designs into native rendering rather than ship a CSS or browser stack for the shell. I considered Smithay as a foundation for the compositor, rather than reimplementing every low-level interface.
- **A GNOME-native feel in real apps, too.** The custom Rust toolkit is only for compositor-owned surfaces such as the panel, overview, notifications, calendar, and Quick Settings. Standalone apps use GTK4 through gtk4-rs, libadwaita, and Relm4. Strata Settings already follows that split. I also wanted to explore built-in blur inspired by Blur my Shell, so a visual effect I like could be a first-class part of the compositor rather than an afterthought.

## Where I spent the optimization effort

1. **Make idle really idle.** The overview, app grid, search, calendar, and Quick Settings should not keep waking the render thread after they settle. A changing thumbnail, a client frame callback, or an animation must still get serviced. That is different from saying the entire desktop stops polling: one profiling pass still reported a 100 ms desktop-service poll on the dispatch side.
2. **Only repaint what changed.** A clock tick, calendar selection, or small update inside a window preview should not redraw an entire output. Strata tracks changed regions and has conservative fallbacks where the fine-grained calculation is unsafe. For instance, rotated or flipped client buffers repaint the visible thumbnail rather than risk leaving stale edge pixels.
3. **Keep presentation moving independently.** Render work and animations should not stall just because the event-dispatch path is busy. The prototype exercised overview animations with dispatch paused. Its native presentation work also tested dynamic triple buffering, where the renderer can prepare a scene while the display presents the previous frame.
4. **Reduce memory churn and background work.** Reuse shell pixel buffers without replacing a snapshot an animation still needs. Cache text and icon work, avoid repeated allocations when looking up UI state, and make app discovery cheaper without breaking detection of installs, removals, translated names, or executable permission changes.
5. **Measure first, then check for regressions.** Profile individual interactions and compare screenshots with the reference build. Exercise nested Wayland and virtual KMS paths. Keep the before-and-after numbers even when a change helps CPU time or allocation but does not help presentation time.

## What the prototype demonstrated

| Area | What the development runs reported |
| --- | --- |
| Idle overview, app grid, and search | 225 unnecessary frame evaluations dropped to zero across 22.5 seconds of nested tests. A minimized client still updated its thumbnail and received its Wayland frame callback. |
| Live window previews | At 125% scale, two small updates went from repainting 921,600 pixels to 1,653. Median render time fell from 43.35 ms to 1.26 ms in nested software GLES. With tracing off, render-thread CPU fell from 1.71 ms to 1.41 ms per callback. |
| Calendar repaint and buffer reuse | With a forecast displayed, one calendar test went from 33.14 ms to 2.10 ms median render time on llvmpipe. In a separate 175%-scale test, cumulative allocations across 100 date selections fell from 375.95 MiB to 30.57 MiB. Frame times in that allocation test were mixed. |
| Background app discovery | Two idle scans allocated 87% fewer bytes, and median CPU time per scan fell 39-40% across three locales with the same 110 desktop files. |
| Native frame pacing | A controlled virtual KMS run demonstrated 24 overlaps between preparing a frame and presenting the previous one. The software benchmark did not show an overall throughput win, so this established that the paths can work independently, not that triple buffering is always faster. |

The next build fixed stale pixels beneath translucent preview edges, passed 303 Rust and 17 profiler tests, and matched all 162 image comparisons and four virtual KMS display checksums. It exposed an open layout bug at 1280 x 720 and 250% scale: the controls left no room for the preview. The next run was working on that fix. Those comparisons tested the optimized build against its reference behavior. They are not proof that every component matches GNOME pixel for pixel.

## Benchmarks against GNOME Shell 51

The repository carries a head-to-head comparison with GNOME Shell 51.0, run on one machine with a 1280 x 720 virtual display at 60 Hz. Both shells rendered in software through Mesa llvmpipe, with no GPU involved, and each workload ran eight paired times. Strata's totals include the Weston process hosting it, while GNOME's are its single combined process. The full method, per-trial data, and every measurement are in the repo under docs/benchmarks.

Where Strata is ahead is memory and idle cost:

| Workload | Strata | GNOME 51.0 | Difference |
| --- | --- | --- | --- |
| Desktop, display processes | 171.9 MiB PSS | 234.3 MiB PSS | 26.6% less memory |
| Desktop, shell only | 152.1 MiB PSS | 234.3 MiB PSS | 35.1% less memory |
| Desktop idle CPU | 0.48% of one core | 0.89% of one core | 42.8% less |
| Overview, display processes | 180.7 MiB PSS | 234.4 MiB PSS | 22.7% less memory |

Where it is behind is repaint throughput, and it is not close yet:

| Workload | Strata | GNOME 51.0 |
| --- | --- | --- |
| Document scroll | 39.2 updates per second, 33.8 ms CPU per update | 59.5 updates per second, 5.7 ms CPU per update |
| Full repaint | 22.1 updates per second, 58.2 ms CPU per update | 56.7 updates per second, 8.7 ms CPU per update |

Small, sparse updates are roughly even on pacing. With a 60 x 60 patch changing per frame, both shells delivered about 58 updates per second with a 95th percentile frame callback of about 15 ms, though Strata spent more CPU to get there.

That split is about where the project is. The idle and memory work landed first, and it shows. The repaint path is still early, and a full-screen repaint is the worst case for it. Strata is very much a work in progress, so being slower there is expected rather than surprising. What these numbers rule out is claiming a general speedup: on this setup, Strata is a lighter desktop that currently renders heavy updates more slowly than GNOME.

## Where it stood

Strata had moved beyond mockups into a working, testable desktop prototype. The phased approach was to get core shell interactions behaving correctly, optimize one measured path at a time, and prove that the resulting frames still looked right. The next bar is testing on physical GPUs: how the desktop feels under load, how much idle power it actually uses, how it handles varied displays and scaling, and which everyday GNOME workflows and integrations still need work. It is not a drop-in GNOME replacement yet, and the software and virtual-display benchmarks do not establish a system-wide speedup.

The project is ultimately about keeping GNOME's interaction design while making the work under it easier to reason about. I want to know what wakes the renderer, how much of the screen actually needs to change, and which parts are delaying the next frame. If a rewrite cannot show that clearly, using a different language was not enough.

## Current status: source recovered

The less elegant part had a better ending than I expected. I was developing Strata in Codex Cloud through Hofstra's ChatGPT Edu workspace, and the university disabled Codex access on December 2, with the latest source only in a session I could no longer open and the exported archive never downloaded.

On December 7, Hofstra ITS temporarily re-enabled Codex for a few hours so I could get back in. I reopened the session, downloaded the source archive, and pushed the code to GitHub: [GlitchSlayed/Strata-Shell](https://github.com/GlitchSlayed/Strata-Shell). Development is unpaused, and this time the source lives in version control from the start.

## Basis for this write-up

The motivation and original constraints come from my [GNOME rewrite discussion](https://chatgpt.com/c/6b0dae9d-b184-83ea-aa2f-a6cae7d2c609?messageId=9ecfc485-9c69-4d16-9f70-412273d99a26) and [rendering-stack discussion](https://chatgpt.com/c/6b0fc7dc-12d8-83ea-9a4b-27bcd96da81d?messageId=a0bb5675-96ee-49d4-b006-bb0d7e2a0f3c). Implementation details are from the Strata Codex development reports through December 2, 2026, and the head-to-head numbers are from the benchmark suite in the public repository. The source itself is on GitHub now, linked above.
