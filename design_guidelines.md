# My Research Assistant - Design Guidelines

## Design Approach

**Reference-Based Institutional Design**
Drawing from leading academic platforms (Stanford Medicine, MIT Research, NIH systems) and enterprise research tools (Notion for researchers, Monday.com for labs). The design balances institutional authority with modern usability, combining traditional academic credibility with contemporary SaaS platform polish.

**Core Principles:**
- Professional institutional trust through structured hierarchy
- Research-focused efficiency with minimal cognitive load
- Academic credibility balanced with modern interface patterns
- Data-dense displays with clear visual organization

---

## Typography System

**Font Families:**
- Primary: Inter (via Google Fonts) - clean, professional sans-serif for UI and body text
- Accent: Merriweather (via Google Fonts) - serif for institutional credibility in headlines and hero sections

**Hierarchy:**
- Hero Heading: Merriweather, 4xl to 6xl (responsive), font-semibold
- Section Headings: Inter, 3xl to 4xl, font-bold
- Card Titles: Inter, xl to 2xl, font-semibold
- Dashboard Stats Numbers: Inter, 3xl to 4xl, font-bold
- Body Text: Inter, base to lg, font-normal
- Metadata/Labels: Inter, sm to base, font-medium
- Chat Interface: Inter, base, font-normal with medium weight for AI responses

---

## Layout System

**Spacing Primitives:** Use Tailwind units of 3, 4, 6, 8, 12, 16 consistently
- Component padding: p-6 to p-8
- Section spacing: py-16 to py-24 on desktop, py-12 on mobile
- Card gaps: gap-6 to gap-8
- Dashboard grid gaps: gap-4 to gap-6

**Grid Structure:**
- Dashboard stats: 4-column grid (lg:grid-cols-4 md:grid-cols-2 grid-cols-1)
- Feature sections: 3-column grid (lg:grid-cols-3 md:grid-cols-2 grid-cols-1)
- Two-column layouts for AI chat + context panels
- Container: max-w-7xl for main content, max-w-6xl for text-focused areas

---

## Component Library

### Navigation
**Primary Header:** Full-width institutional header with UCSF branding left-aligned, horizontal navigation center, user profile/notifications right. Sticky positioning with subtle bottom border. Height: h-16 to h-20.

### Hero Section
**Research Hero Banner:** Full-width immersive hero (min-h-[600px] to min-h-[700px]) featuring campus/lab imagery overlay. Two-column asymmetric layout - left 60% contains headline (Merriweather), supporting text, primary CTA ("Start Your Research Project") with backdrop blur (backdrop-blur-md) and secondary CTA ("Explore Features"). Right 40% shows floating stats preview card with live metrics.

### Dashboard Components

**Stats Cards:** Four-across grid of elevated cards displaying key metrics:
- Large numerical value (3xl to 4xl font)
- Descriptive label below
- Small trend indicator with icon (up/down arrow)
- Subtle icon accent top-right corner
- Card elevation: shadow-sm with hover:shadow-md transition
- Padding: p-6

**Quick Actions Panel:** Horizontal scrollable cards (on mobile) showing:
- Icon with institutional styling
- Action title
- Brief description
- Chevron right indicator
- Cards use backdrop treatment for depth

**Research Projects Table:** Clean data table with:
- Sticky header row
- Alternating subtle row backgrounds
- Status pills (rounded-full badges)
- Action buttons right-aligned
- Sortable columns with arrow indicators
- Pagination below with page numbers and prev/next

### AI Chat Interface

**Chat Container:** Two-column layout (70/30 split):

Left Panel - Conversation:
- Message bubbles with distinct user/AI styling
- User messages: right-aligned, compact
- AI responses: left-aligned with avatar icon, more padding
- Timestamp metadata below messages
- Input field at bottom with send button, file attach icon
- Auto-scroll to latest message
- Suggested prompts as pill buttons when conversation starts

Right Panel - Context:
- Current research project summary card
- Relevant document snippets
- Quick links to IRB forms
- Recent searches
- Collapsible sections with expand/collapse icons

### Tools Sections

**Budget Calculator:** Card-based calculator with:
- Left: Input form with labeled fields, currency formatting, calculation breakdown
- Right: Visual breakdown (simple bar chart representation with labeled segments)
- Total prominently displayed at bottom
- Export/Save options as secondary buttons

**IRB Compliance Tracker:** Multi-step progress visualization:
- Horizontal stepper showing stages (Draft, Submission, Review, Approval)
- Current step highlighted with checkmarks on completed
- Checklist within each step showing required documents
- Upload areas for each document type
- Status indicators with institutional badge styling

### Feature Showcase Section

Three-column grid highlighting platform capabilities:
- Each card contains icon (top), heading, description paragraph
- Cards have subtle elevation and hover lift effect
- Icons use institutional symbol set
- Balanced padding (p-8)
- Learn more link at bottom of each card

### Testimonials/Case Studies

Two-column grid showing research success stories:
- Researcher photo (rounded square)
- Quote with quotation marks styling
- Researcher name, department, project type
- Brief results/impact summary
- Card format with generous padding

### Footer

Four-column institutional footer:
- Column 1: UCSF logo, mission statement
- Column 2: Quick Links (Research Resources, Training, Support)
- Column 3: Tools (Dashboard, AI Assistant, Budget Tools, IRB Portal)
- Column 4: Contact information, social links, accessibility statement
- Bottom bar: Copyright, privacy policy, terms of use links
- Academic credibility badges/certifications displayed

---

## Images

**Hero Section:** Large, high-quality banner image (1920x800px minimum) showing UCSF campus with researchers in lab setting or medical research facility. Image should convey institutional prestige and active research environment. Position: background with gradient overlay (dark to transparent) for text legibility.

**Dashboard Background:** Subtle abstract scientific pattern or faded campus aerial view as page background (very low opacity, non-distracting).

**Feature Cards:** Icons only, no photos - maintain professional clarity.

**Testimonials:** Researcher headshots (square format, 200x200px) with professional institutional photography style.

**Chat Interface:** No imagery - focus on conversational clarity.

**Secondary Sections:** Optional supporting imagery showing lab equipment, collaborative research spaces, or UCSF facilities where context-appropriate (used sparingly, never decoratively).