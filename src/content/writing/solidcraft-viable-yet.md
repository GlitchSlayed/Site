---
title: "Is SolidCraft Viable Yet?"
description: "SolidCraft is a free, open source parametric CAD program that copies Fusion 360's layout and workflow on purpose, written in Rust and built largely by AI coding agents. It already does real sketching, constraints, and features. The question is whether it can handle the kind of parts I actually make."
date: 2026-12-02
tags: ["CAD", "Open Source", "Rust", "Fusion 360"]
draft: true
sample: false
featured: false
---

Fusion 360 is the CAD program a lot of us learned on, and it comes with the usual Autodesk arrangement: a subscription, an account, and your files living in their cloud by default. SolidCraft is a new project asking what happens if you rebuild that experience as free, open source software that runs locally. I have used it a bit alongside Fusion, SolidWorks, and Solid Edge, and it is moving fast enough that I want to answer a practical question: is it viable yet for real parts, or is it still a demo?

## What SolidCraft is

SolidCraft is a parametric 3D CAD application. Parametric means the workflow Fusion and Onshape users already know: sketch a 2D profile, constrain it with dimensions and relations, then turn it into 3D with features like extrude, revolve, and fillet. Change a dimension later and the model rebuilds from the feature timeline.

The Fusion connection is deliberate, not an accident. The layout copies Fusion's Design workspace: the toolbar across the top, the component browser on the left, the feature timeline along the bottom. The point is that a Fusion user can sit down and already know where things are. Underneath it is a completely separate implementation. The program is written almost entirely in Rust, it is open source under MIT or Apache 2.0, and there is no account and no subscription. It runs on Windows, Mac, and Linux, including Linux packages like AppImage, deb, rpm, and Flatpak, and there is a browser version if you do not want to install anything.

The other unusual part is how it is being built. The project, led by bherbruck and now maintained under Tangency Labs, was written largely by AI coding agents in a very short first sprint, and development has continued at that pace since. Releases land almost daily. The repo is closing in on 20,000 GitHub stars, which is a lot of attention for a CAD program that first released in October 2026.

## Why this is bigger than one app

It is worth stepping back, because the important thing about SolidCraft is not really the feature list. It is what happens to the price of entry for engineering.

CAD has been gated for a long time. Fusion is $680 a year once you are paying for it. SolidWorks and Onshape cost more. The free routes come with strings: student licenses expire, Fusion's personal tier has limits Autodesk can change at renewal, and your files sit in someone else's cloud under someone else's terms. For a professional that is a business expense. For a student, a hobbyist, a school with a room full of old laptops, or someone in a country where that subscription is a month's pay, it is a wall. A lot of people who could be designing parts never get past it.

A free, open source CAD program with a familiar, modern interface lowers that wall in a way the existing free option does not. FreeCAD definitely has more features than SolidCraft today. It has years of development behind it, workbenches for things SolidCraft does not attempt yet, and it can do real work. But FreeCAD has a steep learning curve, a janky interface that feels a generation old, and a way of doing things that sends a lot of beginners back to Fusion within an afternoon. That is not a knock on the people building it, it is just the honest user experience, and I have felt it myself. SolidCraft's bet is the opposite one: fewer features, but the layout and workflow people already know, in an interface that feels current. For getting new people into engineering, the second bet might matter more.

And frankly, the more competition the merrier. Autodesk has had the accessible end of CAD mostly to itself for a decade, and it shows in the pricing and the cloud lock-in. A credible free alternative, even an incomplete one, is pressure in the right direction. It also gives Linux users a native, modern option that is not a browser tab or a compatibility layer, which is its own long standing gap. If SolidCraft pushes Fusion to be cheaper or FreeCAD to be friendlier, everybody wins, including the people who never switch.

## What is implemented as of the latest release

The latest release I found is 0.48.1, from November 24, and the feature list is past the toy stage:

- **Sketching with a real constraint solver.** Sketches, dimensional and geometric constraints, and parameters that drive the model when edited.
- **The core feature set.** Extrude, revolve, sweep, and loft, plus fillet, shell, holes, threads, and patterns. Those are the features most simple parts are actually built from.
- **A new geometry kernel.** Early builds ran on truck, a Rust geometry library. Version 0.40 moved to a new kernel, and the project is honest that older designs can rebuild slightly differently when opened in newer versions.
- **Assemblies, early form.** Since 0.41, a Constrain dialog can place one part against another with rules like Mate, Flush, and Distance.
- **2D drawings.** New in 0.45: drawings on ISO or ANSI sheets with a title block, standard views, dimensions, notes, and parts lists. This matters more than it sounds, because a model you cannot document is hard to hand to anyone.
- **File exchange.** Native .solidcraft files, plus STEP, IGES, 3MF, STL, OBJ, and DXF. It can also import FreeCAD and Rhino files. It cannot open Fusion files directly.
- **Built-in AI agent support.** There is a chat panel and an MCP server, so an agent like Claude Code or Codex can drive the modeler. That fits how the project itself gets built.

What is not there yet matters just as much. There is **no CAM**, so no toolpaths for a mill or router, and the roadmap defers the whole manufacturing workspace. There is no simulation. The project describes itself as "early but usable for simple parts," and the team's own testing backs that framing: they rebuild 90 reference parts and check volume, area, and shape against hand or FreeCAD values, and all 90 pass. That is a good sign for the modeling core, and it is not the same thing as surviving a semester of real design work.

For context on my own use: at Arkwin my CAD work was mostly Solid Edge, fixtures and tooling for parts that had to be machined and tested. Fusion is what I have used on my own time. So my bar for "viable" is not rendering a nice demo part. It is whether I could model a fixture, change my mind halfway through, document it, and hand the file to someone else without the tool fighting me.

## The test cases I want to run

I have not run these yet. This is the evaluation I plan to do, with what I would check in each one.

**Test 1: The simulation bracket.** Model the aerospace bracket from my simulation project: a 100 by 60 by 6 mm base plate, four M6 clearance holes, a 6 mm web rising 70 mm, a 12 mm lug hole near the top, and a 5 mm fillet at the web base. This is a fair first test because it is all basic features, sketch, extrude, hole pattern, fillet. The real check comes after: change the web thickness and the fillet radius in the timeline and see whether the model rebuilds cleanly or falls apart. Parametric CAD lives or dies on edits, not on the first build.

**Test 2: A workholding spacer.** A small block with a pocket, close tolerance holes, and a threaded hole, modeled the way I would model a fixture spacer at work. This tests holes and threads properly, and then the drawing: can I produce a dimensioned 2D drawing with a title block that another person could actually machine from? If the drawing output is weak, the tool is a modeler, not a replacement.

**Test 3: A revolved part.** A simple nozzle profile or a stepped shaft, built with revolve, then a loft between two sections. Revolve and loft are where young geometry kernels tend to show their limits, especially with clean faces and edges that fillet correctly afterward.

**Test 4: A two part assembly.** Two plates and a pin, placed with the Mate, Flush, and Distance constraints. Then move one part's dimension and see if the assembly follows. Assembly behavior is new in SolidCraft, so this is the test most likely to find rough edges.

**Test 5: The round trip.** Export the bracket as a STEP file, open it in FreeCAD and SolidWorks, and check the overall dimensions and volume against the original. Then import a FreeCAD file into SolidCraft and do the same. A CAD tool does not live alone, and a bad STEP export quietly ruins the whole idea of switching.

## Where I land, for now

Based on what is implemented, SolidCraft looks viable today for simple, single parts: brackets, spacers, enclosures, 3D printed parts, the kind of thing where the feature list above is the whole job. It is not viable yet as a full Fusion replacement for my work, because CAM and production drawings under deadline are exactly where Fusion still earns its subscription, and SolidCraft's CAM does not exist and its drawings are weeks old.

The honest answer is that the test cases above are what will decide it, and I would rather run them than guess. If the bracket survives its edits and the STEP round trip is clean, that changes the conversation from "interesting demo" to "tool I keep installed." I will update this post with the results once I have run them.
