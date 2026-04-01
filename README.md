# NutrailVR — Immersive Therapeutic VR Platform

> A browser-based, WebXR-ready virtual reality wellness platform delivering 19 evidence-based therapeutic environments for stress relief, pain management, and emotional well-being.

---

## Table of Contents

1. [Problem Statement](#1-problem-statement)
2. [What The Platform Does](#2-what-the-platform-does)
3. [System Overview](#3-system-overview)
4. [System Architecture](#4-system-architecture)
5. [Code Structure & Reproducibility](#5-code-structure--reproducibility)
6. [Core Logic Deep Dive](#6-core-logic-deep-dive)
7. [Architecture Decisions](#7-architecture-decisions)
8. [Performance Optimizations](#8-performance-optimizations)
9. [Setup Instructions](#9-setup-instructions)
10. [API Reference](#10-api-reference)
11. [Known Limitations](#11-known-limitations)
12. [What I'd Improve With More Time](#12-what-id-improve-with-more-time)

---

## 1. Problem Statement

Mental health and chronic pain affect hundreds of millions of people globally, yet access to effective, non-pharmacological interventions remains limited. Traditional therapy is expensive, geographically constrained, and often unavailable during acute episodes of anxiety, pain, or distress.

**Clinical research shows:**
- Virtual Reality exposure to nature environments reduces cortisol by 12–16% (Shinrin-yoku studies)
- VR-based distraction (SnowWorld) reduces perceived burn pain by up to 50% (Harborview Medical Center trials)
- "Blue Mind" environments induce meditative alpha brain waves (Dr. Wallace J. Nichols)
- Awe-inducing scenes (space, mountains) reduce ego-focus and rumination (UC Berkeley)

**The gap:** These interventions exist in expensive clinical hardware. NutrailVR brings them to any browser — desktop, mobile, or VR headset — with zero installation.

**Target users:**
- Patients undergoing painful medical procedures
- Individuals managing chronic stress, anxiety, or depression
- Therapists seeking digital adjunct tools
- Seniors experiencing loneliness or cognitive decline
- Children and teens needing distraction or emotional regulation support


---

## 2. What The Platform Does

NutrailVR is a single-page application that renders immersive 360° panoramic environments inside a WebGL sphere, layered with therapeutic tools:

### 19 Therapeutic Scenes

Each scene is mapped to a clinical use case with evidence-based benefits:

| Scene | Category | Best For | Evidence Base |
|---|---|---|---|
| 🌲 Forest Retreat | Stress Relief | Anxiety, work stress | Shinrin-yoku (forest bathing) research |
| 🌊 Ocean Calm | Calming & Focus | Insomnia, ADHD | Blue Mind — Dr. Wallace J. Nichols |
| ⛰️ Mountain Peak | Perspective & Clarity | Depression, life transitions | Awe research, UC Berkeley |
| 🏖️ Kids Beach | Playful Distraction | Pediatric patients, procedures | Pediatric distraction therapy |
| 🌿 Teen Meadow | Emotional Regulation | Teen anxiety, school stress | Adolescent mental health research |
| 💧 Lake Serenity | Deep Relaxation | Burnout, sleep disorders | Progressive muscle relaxation studies |
| 🌻 Garden Social | Memory & Connection | Seniors, dementia care | Horticultural & reminiscence therapy |
| ❄️ SnowWorld | Pain Management | Burn care, chronic pain | SnowWorld clinical trials, Harborview |
| 🐬 Ocean Exploration | Attention Absorption | Physical therapy, chronic pain | Aquatic therapy & color psychology |
| 🚀 Space Journey | Awe & Transcendence | End-of-life care, severe anxiety | Overview Effect studies |
| 🔥 Cozy Fireplace | Comfort & Security | PTSD, hypervigilance | Safety response research |
| ⛈️ Thunderstorm | Emotional Release | Anger, emotional numbness | Cathartic exposure therapy |
| 💦 Tropical Waterfall | Sensory Immersion | Sensory processing, grounding | Sensory integration therapy |
| ☁️ Above the Clouds | Transcendence | Existential distress | Mindfulness altitude studies |
| 🌅 Sunset Horizon | Hope & Renewal | Grief, hopelessness | Positive psychology research |
| 🌸 Zen Garden | Mindfulness | OCD, rumination | Mindfulness-based stress reduction |
| 🌧️ Rainy Window | Comfort & Nostalgia | Loneliness, homesickness | Comfort psychology |
| 🌌 Stargazing | Cosmic Perspective | Existential anxiety | Awe-based interventions |
| 🏜️ Desert Oasis | Resilience | Burnout, depletion | Resilience & restoration research |

### Core Feature Set

- **360° Panoramic Rendering** — Equirectangular images mapped onto an inverted sphere using Three.js
- **Ambient Audio System** — Scene-specific soundscapes with crossfading and multi-layer mixing
- **Guided Breathing** — 4-phase box breathing (4s inhale → 4s hold → 6s exhale → 2s rest)
- **Soundscape Mixer** — Layer up to 7 independent ambient sounds with individual volume control
- **AI Therapist Companion** — Streaming chat powered by a Supabase Edge Function
- **Session Analytics** — Pre/post stress and pain ratings with trend charts
- **Pain Distraction Game** — Interactive snowball target game in the SnowWorld scene
- **Animated Creatures** — Scene-specific 3D creatures (butterflies, fireflies, birds, fish, dragonflies)
- **WebXR Support** — Enter immersive VR mode on compatible headsets (Meta Quest, PCVR)

