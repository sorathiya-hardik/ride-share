# UI Banani Design Compliance Checklist

**Purpose**: Verify current implementation matches Banani "Blue Minimal" design specifications  
**Created**: 2026-03-31  
**Status**: In Progress  
**Reference**: [Banani Design](https://app.banani.co/flow/SlVcHWWaO1oT) | [Spec](../spec.md#layout-components-required-implementation)

---

## 🎨 Color Palette Verification

### Primary Colors

- [ ] Primary: `#2563EB` (Blue) - buttons, links, active states
- [ ] Background: `#F9FAFB` (Light Gray) - main app background
- [ ] Card: `#FFFFFF` (White) - cards, sidebar, navbar
- [ ] Foreground: `#111827` (Dark Gray) - primary text
- [ ] Border: `#E5E7EB` (Light Border) - all borders and dividers

### Secondary Colors

- [ ] Secondary: `#EFF6FF` (Light Blue) - active sidebar items, wallet pill
- [ ] Secondary Foreground: `#2563EB` (Blue) - text on light blue backgrounds
- [ ] Muted: `#F3F4F6` (Light Gray) - hover states
- [ ] Muted Foreground: `#6B7280` (Medium Gray) - secondary text

### Functional Colors

- [ ] Success: `#10B981` (Green) - success states, confirmation
- [ ] Destructive: `#EF4444` (Red) - errors, delete, logout
- [ ] Warning: `#F59E0B` (Amber) - warnings

**Current Status**: ❌ **FAILED** - Using `slate-*` Tailwind classes instead of Banani hex values

---

## 📐 Layout: Navbar (Top Header)

### Structure

- [ ] Height: 64px (h-16)
- [ ] Position: sticky top-0
- [ ] Background: White (#FFFFFF)
- [ ] Border-bottom: 1px solid #E5E7EB
- [ ] Padding: 0 24px (px-6)
- [ ] Shadow: sm

### Left Section

- [ ] Hamburger menu button (mobile only, lg:hidden)
  - Color: #6B7280 with hover to #111827
  - Icon size: 24px
- [ ] BikeShare Logo (desktop only, hidden lg:flex)
  - [ ] Blue box: 32px × 32px, bg: #2563EB, border-radius: 8px
  - [ ] White Bike icon: 20px, centered
  - [ ] "BikeShare" text: 18px, font-weight: 700, color: #111827
  - [ ] Gap: 10px between icon and text

### Right Section

- [ ] Wallet Balance Pill
  - [ ] Background: #EFF6FF
  - [ ] Text: #2563EB, font-weight: 600, 14px
  - [ ] Border-radius: fully rounded (9999px)
  - [ ] Padding: 6px 16px
  - [ ] Wallet icon: 16px with 8px gap
  - [ ] Format: ₹1,040.00
- [ ] Notification Bell
  - [ ] Icon: 20px
  - [ ] Badge: Red (#EF4444) with white text
  - [ ] Dropdown menu functional
- [ ] User Avatar
  - [ ] Size: 36px circular
  - [ ] Background: #2563EB
  - [ ] Border: 2px solid #E5E7EB
  - [ ] Initials: white, centered

**Current Status**: ❌ **FAILED**

- Missing BikeShare logo on desktop
- Height is 56px instead of 64px
- Wallet pill: slate-100/slate-700 instead of #EFF6FF/#2563EB
- Border color not explicit

**Files to Update**: `components/shared/Navbar.tsx`

---

## 📐 Layout: Sidebar (Left Navigation)

### Structure

- [ ] Width: 240px (w-60)
- [ ] Background: White (#FFFFFF)
- [ ] Border-right: 1px solid #E5E7EB
- [ ] Position: Fixed left (desktop), overlay (mobile)
- [ ] Mobile: Slide-in with backdrop overlay

### Logo Section

- [ ] Same BikeShare branding as Navbar
- [ ] Blue box: 32px × 32px, bg: #2563EB, radius: 8px
- [ ] White Bike icon: 20px
- [ ] "BikeShare" text: 18px, font-weight: 700, color: #111827
- [ ] Border-bottom: 1px solid #E5E7EB
- [ ] Close button (mobile): right-aligned, X icon

### Navigation Items

- [ ] Container padding: 16px with 8px vertical gaps
- [ ] Each item padding: 10px 12px
- [ ] Border-radius: 8px
- [ ] Icon size: 20px
- [ ] Text: 14px, font-weight: 500
- [ ] Icon-text gap: 12px

### Active State

- [ ] Background: #EFF6FF (light blue)
- [ ] Text color: #2563EB (blue)
- [ ] Icon color: #2563EB (blue)

### Inactive State

- [ ] Background: transparent
- [ ] Text color: #4B5563 (gray)
- [ ] Icon color: #4B5563 (gray)
- [ ] Hover background: #F3F4F6 (light gray)
- [ ] Hover text: #111827 (darker)

### Navigation Order

1. [ ] Dashboard (LayoutDashboard icon)
2. [ ] Create Ride (PlusCircle icon)
3. [ ] Find Ride (Search icon)
4. [ ] Ride Requests (Users icon)
5. [ ] Ride History (History icon)
6. [ ] Wallet (Wallet icon)

### Logout Button

- [ ] Position: Bottom with spacer (margin-top: auto)
- [ ] Color: #EF4444 (red) for icon and text
- [ ] Hover background: #FEF2F2 (light pink)
- [ ] Border-top: 1px solid #E5E7EB separator

**Current Status**: ❌ **FAILED**

- Background: slate-900 (dark) instead of white
- Text: white instead of gray
- Active state: blue-600 instead of light blue (#EFF6FF)
- Missing BikeShare logo
- Wrong color scheme entirely

**Files to Update**: `components/shared/Sidebar.tsx`

---

## 📐 Layout: Footer

### Structure

- [ ] Background: White or #F9FAFB
- [ ] Border-top: 1px solid #E5E7EB
- [ ] Padding: 24px vertical, 24px horizontal
- [ ] Layout: Centered with justified spacing
- [ ] Font-size: 14px
- [ ] Text color: #6B7280 (muted gray)

### Content

- [ ] Copyright: "© 2025 BikeShare. All rights reserved."
- [ ] Links: "Terms of Service" and "Privacy Policy"
- [ ] Gap: 24px between copyright and links section
- [ ] Link gap: 16px between each link
- [ ] Link hover: #111827 (foreground)

**Current Status**: ⚠️ **PARTIAL**

- Has footer but branding says "RideShare" not "BikeShare"
- Has BikeIcon which should be removed
- Layout needs exact Banani format

**Files to Update**: `components/shared/Footer.tsx`

---

## 📝 Typography

### Font Family

- [x] Inter font loaded from Google Fonts
- [x] Applied via `--font-inter` variable
- [x] System fallback: sans-serif

### Font Sizes

- [ ] Body text: 14-15px
- [ ] Labels: 14px
- [ ] Headings: Verify hierarchy (18px, 20px, 24px)

### Font Weights

- [ ] Regular: 400 (default)
- [ ] Medium: 500 (nav items, labels)
- [ ] Semibold: 600 (wallet balance, buttons)
- [ ] Bold: 700 (logo text, headings)

**Current Status**: ✅ **PASSED** - Inter configured correctly

---

## 🎯 Responsive Behavior

### Desktop (≥1024px)

- [ ] Sidebar visible and fixed
- [ ] Navbar shows BikeShare logo
- [ ] Hamburger hidden
- [ ] Full layout: Sidebar (240px) + Content (flex-1)

### Mobile/Tablet (<1024px)

- [ ] Sidebar hidden by default
- [ ] Sidebar overlays with backdrop when opened
- [ ] Navbar shows hamburger only (no logo)
- [ ] Close button (X) visible in sidebar
- [ ] Touch-friendly tap targets (min 44px)

**Current Status**: ⚠️ **PARTIAL** - Responsive but needs Banani styling

---

## 🔧 Required Code Changes

### Priority 1: Critical Styling Fixes

1. **Navbar.tsx**

   ```typescript
   // Change height
   className="... h-14 ..." → className="... h-16 ..."

   // Add BikeShare logo (desktop)
   <div className="hidden lg:flex items-center gap-2.5">
     <div className="w-8 h-8 rounded-lg bg-[#2563EB] flex items-center justify-center">
       <Bike className="w-5 h-5 text-white" />
     </div>
     <span className="text-[18px] font-bold text-[#111827]">BikeShare</span>
   </div>

   // Update wallet pill colors
   className="... bg-slate-100 ... text-slate-700"
   → className="... bg-[#EFF6FF] ... text-[#2563EB]"
   ```

2. **Sidebar.tsx**

   ```typescript
   // Change background
   className="... bg-slate-900 text-slate-100 ..."
   → className="... bg-white border-r border-[#E5E7EB] ..."

   // Update active state
   className="... bg-blue-600 text-white"
   → className="... bg-[#EFF6FF] text-[#2563EB]"

   // Update inactive state
   className="... text-slate-300 hover:bg-slate-800"
   → className="... text-[#4B5563] hover:bg-[#F3F4F6]"

   // Add BikeShare logo section (same as Navbar)
   // Update logout button to red
   ```

3. **Footer.tsx**

   ```typescript
   // Update branding
   <span>RideShare</span> → <span>BikeShare</span>

   // Remove BikeIcon, simplify layout
   // Update to centered format:
   © 2025 BikeShare. All rights reserved. | Terms of Service | Privacy Policy
   ```

### Priority 2: Color Class Replacements

Replace all `slate-*` classes with Banani hex values:

- `bg-slate-100` → `bg-[#EFF6FF]` or `bg-[#F3F4F6]`
- `bg-slate-900` → `bg-white` or `bg-[#111827]`
- `text-slate-700` → `text-[#2563EB]` or `text-[#6B7280]`
- `text-slate-300` → `text-[#4B5563]`
- `border-slate-700` → `border-[#E5E7EB]`

---

## 📊 Compliance Score

**Overall Status**: ❌ **NOT COMPLIANT** (30% match)

| Component     | Status     | Compliance                       |
| ------------- | ---------- | -------------------------------- |
| Color Palette | ❌ Failed  | 40% - Using slate colors         |
| Navbar        | ❌ Failed  | 60% - Missing logo, wrong colors |
| Sidebar       | ❌ Failed  | 20% - Completely wrong theme     |
| Footer        | ⚠️ Partial | 70% - Minor branding issues      |
| Typography    | ✅ Passed  | 100% - Inter configured          |
| Responsive    | ⚠️ Partial | 80% - Works but styling issues   |

**Target**: 100% compliance with Banani Blue Minimal design

---

## 🚀 Action Items

1. **Immediate** (Blocking visual issues):
   - [ ] Fix Sidebar: Change from dark to light theme
   - [ ] Fix Navbar: Add BikeShare logo, update wallet pill colors
   - [ ] Fix Navbar: Increase height to 64px

2. **High Priority** (Brand consistency):
   - [ ] Update all "RideShare" to "BikeShare"
   - [ ] Replace all 'slate-\*' with Banani hex colors
   - [ ] Verify all borders are #E5E7EB

3. **Medium Priority** (Polish):
   - [ ] Footer layout centering
   - [ ] Hover states on all interactive elements
   - [ ] Focus states with proper ring colors

4. **Testing**:
   - [ ] Visual comparison with Banani design screenshot
   - [ ] Test responsive breakpoints (mobile/tablet/desktop)
   - [ ] Verify color contrast ratios for accessibility
   - [ ] Test dark mode variables (if applicable)

---

## 📸 Visual Reference

**Banani Design**: [Create Ride Screen](https://app.banani.co/flow/SlVcHWWaO1oT)

**Key Visual Differences to Fix**:

1. Sidebar should be **white**, not dark
2. Navbar wallet pill should be **light blue** (#EFF6FF), not gray
3. BikeShare logo should appear in **both** Navbar and Sidebar
4. All text on white backgrounds should be **gray** shades, not white
5. Active nav items: **light blue background** with blue text, not solid blue

---

**Next Steps**:

1. Review this checklist with implementation team
2. Update components per Priority 1 action items
3. Test against Banani design in browser
4. Re-verify compliance after changes
