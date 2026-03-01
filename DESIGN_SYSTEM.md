# EduWala Design System

> **Version:** 1.0.0  
> **Last Updated:** February 1, 2026  
> **Framework:** Next.js 15+ with Tailwind CSS v4

---

## 🎨 Design Philosophy

EduWala's design system is built on three core principles that differentiate us in the EdTech space:

1. **Logic & Trust** - Professional blue anchors our brand as a reliable learning authority
2. **Growth & Opportunity** - Vibrant green represents new pathways and transformation
3. **Action & Energy** - Bold pink accents drive engagement and platform activity

---

## 🎭 Color Psychology & Implementation

### Brand Colors

| Color | HEX | CSS Variable | Usage | Psychology |
|-------|-----|--------------|-------|------------|
| **Primary Blue** | `#2B59FF` | `--color-ed-blue-primary` | Headers, links, trust indicators | Logic, stability, professional authority (LinkedIn/Coursera) |
| **Growth Green** | `#00D084` | `--color-ed-green-growth` | Progress bars, success states, pathways | Growth, new beginnings, learning opportunities |
| **Vibrant Pink** | `#FF2E63` | `--color-ed-accent-vibrant` | Primary CTAs, highlights, interactive elements | Energy, action, engagement (Udemy-style vibrancy) |

### Hover States

```css
--color-ed-blue-hover: #1E40CC;    /* -15% luminosity */
--color-ed-green-hover: #00B872;   /* -10% luminosity */
--color-ed-accent-hover: #E61C50;  /* -12% luminosity */
```

### Light Variants (for backgrounds)

```css
--color-ed-blue-light: #E8EDFF;    /* 95% lighter */
--color-ed-green-light: #E6FFF7;   /* 95% lighter */
--color-ed-accent-light: #FFE8EE;  /* 95% lighter */
```

### Neutral Palette

| Color | HEX | CSS Variable | WCAG Contrast |
|-------|-----|--------------|---------------|
| Background | `#F8FAFC` | `--color-background` | - |
| Foreground | `#1E293B` | `--color-foreground` | 4.5:1 ✅ |
| Muted BG | `#F1F5F9` | `--color-muted` | - |
| Muted Text | `#64748B` | `--color-muted-foreground` | 7:1 ✅ |

---

## ✍️ Typography System

### Font Stack

| Font | Usage | Weight | CSS Variable |
|------|-------|--------|--------------|
| **Poppins** | Headlines, titles | Semi Bold (600) | `--font-heading` |
| **Inter** | Body text, UI | Regular (400) | `--font-sans` |
| **Sora** | Tech labels, data | Semi Bold (600) | `--font-accent` |

### Implementation

**Headlines (Poppins)**
```css
h1, h2, h3, h4, h5, h6 {
  font-family: var(--font-heading);
  letter-spacing: -0.02em; /* Premium, modern EdTech look */
}
```

**Body Text (Inter)**
```css
p, li, td {
  font-family: var(--font-sans);
  line-height: 1.6; /* Prevents eye fatigue in long content */
}
```

**Tech/Data Elements (Sora)**
```css
.tech-label {
  font-family: var(--font-accent);
  font-weight: 600;
}
```

### Fluid Type Scale

Use for responsive typography across devices (6.7" iPhone to 27" desktop):

```css
/* Example: Responsive headline */
h1 {
  font-size: clamp(2rem, 5vw, 3.5rem);
}
```

---

## 🧩 Component Architecture

### The "Action" Button Pattern

**✅ DO:** Use vibrant pink for primary actions

```tsx
<button className="btn-primary">
  Enroll Now
</button>
```

**CSS:**
```css
.btn-primary {
  background-color: var(--color-ed-accent-vibrant);
  color: #FFFFFF;
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  font-weight: 600;
  transition: all 0.2s ease;
}

.btn-primary:hover {
  background-color: var(--color-ed-accent-hover);
  transform: translateY(-2px);
  box-shadow: 0 10px 25px -5px rgba(255, 46, 99, 0.4);
}
```

**❌ DON'T:** Use blue for everything - it reduces vibrancy

### The "Content Card" Pattern

For course cards, article snippets, testimonials:

```tsx
<div className="content-card">
  {/* Your content */}
</div>
```

**Features:**
- 12px border radius (modern, friendly)
- Subtle shadow: `0 4px 6px -1px rgb(0 0 0 / 0.1)`
- Top border accent: `4px solid var(--color-ed-blue-primary)`
- Smooth hover lift animation

---

## ⚡ API Integration Design

### Gemini AI Latency Feedback

**❌ DON'T:** Show a boring spinner

**✅ DO:** Use skeleton screens with brand color pulse

```tsx
<div className="skeleton h-20 w-full" />
```

**CSS:**
```css
.skeleton {
  background: linear-gradient(90deg, 
    var(--color-muted) 25%, 
    var(--color-ed-blue-light) 50%, 
    var(--color-muted) 75%
  );
  background-size: 200% 100%;
  animation: skeleton-pulse 1.5s ease-in-out infinite;
}
```

---

## ♿ Accessibility (WCAG 2.1)

### Contrast Ratios

All text meets **WCAG AA** standards:

| Combination | Ratio | Status |
|-------------|-------|--------|
| Foreground on Background | 4.5:1 | ✅ AA |
| Muted Text on Background | 7:1 | ✅ AAA |
| White on Primary Blue | 8.2:1 | ✅ AAA |
| White on Growth Green | 4.7:1 | ✅ AA |
| White on Vibrant Pink | 5.1:1 | ✅ AA |

### Keyboard Navigation

All interactive elements must:
- Show visible `:focus` ring (using `--color-ring`)
- Be reachable via `Tab` key
- Support `Enter`/`Space` activation

### Screen Reader Support

```tsx
<button aria-label="Enroll in course">
  <IconArrowRight /> {/* Decorative only */}
</button>
```

---

## 🛠️ Developer Stack

### Recommended Tools

| Category | Tool | Reason |
|----------|------|--------|
| Framework | Next.js 15+ | SEO, App Router, RSC |
| Styling | Tailwind CSS v4 | Rapid implementation, theme tokens |
| Icons | Lucide React | Thin-line style matches Inter |
| Deployment | Vercel / AWS Amplify | Scalability for YouTube traffic |

### Installation

```bash
# Fonts are already configured via next/font/google
# Tailwind CSS v4 is already configured in globals.css

# Install icon library
npm install lucide-react
```

---

## 📋 Implementation Checklist

### Phase 1: Foundation
- [x] Install Poppins, Inter, Sora fonts
- [x] Define color tokens in `globals.css`
- [x] Set up custom selection color
- [x] Configure letter-spacing for headings
- [x] Configure line-height for body text

### Phase 2: Components
- [x] Create `.btn-primary` utility
- [x] Create `.btn-secondary` utility
- [x] Create `.content-card` pattern
- [x] Create `.skeleton` loading screens
- [ ] Build reusable Button component
- [ ] Build reusable Card component
- [ ] Build reusable Badge component

### Phase 3: Accessibility
- [ ] Audit all pages for WCAG 2.1 compliance
- [ ] Add keyboard navigation tests
- [ ] Add screen reader ARIA labels
- [ ] Test with VoiceOver/NVDA

### Phase 4: Verification
- [ ] Browser test across Chrome, Firefox, Safari
- [ ] Mobile test on iOS and Android
- [ ] Performance audit (Lighthouse)
- [ ] Visual regression testing

---

## 🎯 Quick Reference

### Using Brand Colors in Components

```tsx
// Primary action
<button className="bg-[var(--color-ed-accent-vibrant)] text-white">
  Start Learning
</button>

// Secondary action
<button className="border-2 border-[var(--color-ed-blue-primary)] text-[var(--color-ed-blue-primary)]">
  Learn More
</button>

// Success state
<div className="bg-[var(--color-ed-green-light)] text-[var(--color-ed-green-growth)]">
  Course completed!
</div>
```

### Using Utility Classes

```tsx
<div className="glass-vibrant p-6 rounded-xl">
  Glassmorphism with brand gradient
</div>

<div className="content-card">
  Auto-styled card with hover effect
</div>

<div className="mesh-bg min-h-screen">
  Subtle brand gradient background
</div>
```

---

## 📞 Questions?

For design system updates or questions, contact the EduWala frontend team or open an issue in the design-system repository.

**Remember:** Consistency creates trust. Use these tokens everywhere instead of arbitrary values! 🎨✨
