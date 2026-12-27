# TYPESTRIKE — PRIVATE ANALYTICS DASHBOARD REDESIGN

## 1. Objective

Redesign the existing admin dashboard into a beautiful, professional, private analytics and monitoring platform exclusively for the TypeStrike owner.

The dashboard must focus on understanding website visitors, player activity, engagement, gameplay performance and product growth.

It must not become an unnecessary CMS, player management system or game configuration panel.

## 2. Navigation changes

- Completely remove the Dashboard/Admin link from the public navigation bar.
- Remove any associated public navbar button.
- Add a small, discreet analytics dashboard icon to the website footer.
- Use the Lucide `LayoutDashboard` icon.
- Do not display a visible "Admin" or "Dashboard" text label beside the icon.
- Provide an accessible label and a tooltip reading "Analytics Dashboard".
- Match the icon's styling to the existing footer controls.
- Clicking the icon must navigate to `/admin`.
- Unauthenticated visitors must be redirected to the private administrator login.
- Authenticated administrators must be taken directly to the analytics dashboard.

The footer icon is only an entry point. It must not be treated as a security mechanism.

## 3. Mandatory design references

Study and apply appropriate design principles from:

- https://github.com/Z-Coding-dot/glisse
- https://github.com/VoltAgent/awesome-design-md
- https://github.com/nextlevelbuilder/ui-ux-pro-max-skill
- Vercel Analytics
- Plausible Analytics
- Linear
- Raycast

Follow the existing TypeStrike DESIGN.md and extend it with dashboard-specific design tokens where necessary.

The dashboard must feel like a professionally developed analytics product.

### Visual direction

- Premium dark interface.
- Refined Liquid Glass controls.
- Minimal and compact layout.
- High-quality data visualizations.
- Consistent typography.
- Subtle borders.
- Restrained accent colors.
- Smooth transitions.
- Excellent information hierarchy.
- Responsive design.

Avoid excessive glassmorphism, oversized cards, random gradients, unnecessary decorations and generic AI-generated dashboard layouts.

## 4. Dashboard navigation

Create a dedicated private dashboard layout with the following sections:

- Overview
- Visitors
- Gameplay
- Engagement
- Geography
- Devices
- Traffic Sources
- Settings

Use a compact collapsible sidebar on desktop and an accessible navigation drawer on mobile.

Include a link to return to TypeStrike and a secure logout action.

## 5. Overview

Display the following key performance indicators:

- Total page views.
- Unique visitors.
- Currently active visitors.
- Currently active players.
- Total game sessions.
- Completed games.
- Average session duration.
- Returning visitor rate.
- Game start conversion rate.
- Game completion rate.

Each applicable metric should include a comparison against the previous equivalent period.

Use meaningful trend indicators and small sparklines where appropriate.

Never display fabricated statistics.

## 6. Real-time activity

Create a lightweight real-time monitoring section.

Display:

- Active visitors.
- Active game sessions.
- Recent game starts.
- Recent game completions.
- Current language distribution.
- Current game mode distribution.

Define active visitors using a documented recent-activity window.

Use anonymous session identifiers.

Do not expose individual IP addresses, raw keystrokes or personally identifying information.

Real-time updates must not introduce unnecessary server load or interfere with gameplay.

## 7. Visitor analytics

Track and visualize:

- Total visitors.
- Unique visitors.
- New visitors.
- Returning visitors.
- Page views.
- Visits over time.
- Most visited pages.
- Average visit duration.
- Visitor retention where measurable.

Provide daily, weekly and monthly aggregation.

Clearly document how unique and returning visitors are estimated.

## 8. Gameplay analytics

Track:

- Total games started.
- Total games completed.
- Abandoned games.
- Average gameplay duration.
- Average wave reached.
- Highest wave reached.
- Average WPM.
- Average typing accuracy.
- Average score.
- Average targets destroyed.
- Most popular difficulty.
- Most popular game mode.

Provide separate analytics for:

### Letter Strike
### Word Strike
### Sentence Strike

Allow comparisons between Dari and English across all three modes.

Do not collect the actual characters, words or sentences entered by players.

## 9. Language analytics

Because TypeStrike primarily serves Dari and English speakers, language analytics are particularly important.

Display:

- Dari player percentage.
- English player percentage.
- Sessions by language.
- Average WPM by language.
- Average accuracy by language.
- Average session duration by language.
- Completion rate by language.
- Returning visitors by language where measurable.
- Language popularity over time.

Use natural player-facing language names:

- Dari — دری
- English

## 10. Geographic analytics

Display aggregated geographic information where supported by the analytics provider.

Include:

- Visitors by country.
- Sessions by country.
- Country distribution.
- Geographic activity map.
- Most active countries.

Use a minimal interactive world map and a ranked country table.

Do not collect precise GPS locations.

Do not expose individual visitor locations or IP addresses.

Clearly indicate unavailable geographic information.

## 11. Device analytics

Display:

- Desktop usage.
- Mobile usage.
- Tablet usage.
- Browser distribution.
- Operating system distribution.
- Screen-size categories.

Use this information to identify usability and performance problems across devices.

Avoid collecting unnecessary device fingerprinting information.

## 12. Traffic sources

Track available acquisition information:

- Direct traffic.
- Search engines.
- Social media.
- Referral websites.
- Campaign sources.
- UTM parameters.

Display traffic sources alongside visitor counts and game start conversion rates.

Do not retain unnecessary sensitive information from referral URLs.

## 13. Engagement and conversion funnel

Create a product engagement funnel:

Website visit
→ Game started
→ First target completed
→ First wave completed
→ Game completed
→ Game restarted

Display conversion and abandonment rates between stages.

The purpose is to identify where players lose interest or encounter usability problems.

Track returning players only through privacy-conscious anonymous measurement.

## 14. Date filters

Provide a global date-range selector:

- Today.
- Yesterday.
- Last 7 days.
- Last 30 days.
- Last 90 days.
- Last 12 months.
- All time.
- Custom date range.

All applicable metrics and charts must respond consistently to the selected date range.

Provide additional filters for:

- Language.
- Game mode.
- Difficulty.
- Device category.
- Country.
- Traffic source.

Include a clear reset-filters action.

## 15. Charts and visualizations

Use an appropriate charting library, such as Recharts, if compatible with the existing architecture.

Required visualizations:

- Visitor activity line chart.
- Game session area chart.
- Language distribution chart.
- Game mode distribution chart.
- Device distribution chart.
- Engagement funnel.
- Geographic map.
- Traffic source table.
- Retention chart where sufficient data exists.

Charts must include:

- Accessible labels.
- Responsive sizing.
- Meaningful tooltips.
- Consistent number formatting.
- Loading states.
- Empty states.
- Error states.

Do not create charts merely for decoration.

## 16. Analytics event architecture

Implement a centralized, typed analytics service.

Required events:

- page_view
- session_started
- game_started
- first_target_completed
- target_completed
- wave_completed
- game_completed
- game_abandoned
- game_restarted
- language_selected
- mode_selected
- difficulty_selected

Use aggregated or batched gameplay telemetry where appropriate.

Analytics requests must be asynchronous and must never block typing, animations or the game simulation.

Implement event validation, deduplication and reasonable rate limiting.

Document event schemas and metric definitions.

## 17. Backend and persistence

Inspect the existing backend before selecting an analytics architecture.

Use the existing analytics provider or database if suitable.

If no suitable infrastructure exists, implement a maintainable server-side analytics solution with persistent storage.

Requirements:

- Server-side event validation.
- Efficient database queries.
- Indexed timestamps.
- Anonymous session identifiers.
- Aggregated reporting.
- Configurable data retention.
- Appropriate caching.
- Secure administrative endpoints.
- Environment-based configuration.

Do not use LocalStorage as the centralized analytics database.

Do not introduce unnecessary backend complexity.

## 18. Privacy and security

The public game must remain completely account-free.

The dashboard must require secure administrator authentication.

Implement:

- Server-side authentication.
- Server-side authorization.
- Secure session management.
- Protected analytics API endpoints.
- Login rate limiting.
- Secure logout.
- Appropriate cookie security.
- Environment-based secrets.

Never collect:

- Player names.
- Email addresses.
- Passwords from public players.
- Raw typing input.
- Actual typed sentences.
- Precise geographic locations.
- Unnecessary personal information.

Respect applicable privacy and consent requirements.

Do not expose analytics data publicly.

## 19. Data export

Allow the administrator to export aggregated analytics as CSV.

Support exports based on the selected date range and filters.

Do not include sensitive identifiers or raw personal information.

## 20. Empty and loading states

When no analytics data exists:

- Display a professionally designed empty state.
- Explain that data will appear after genuine activity is recorded.
- Distinguish between zero recorded activity and unavailable data.
- Never generate fake visitors, fake revenue or fake gameplay statistics.

Use subtle skeleton loading states where appropriate.

## 21. Responsive behavior

The dashboard must work on desktop, tablet and mobile.

Requirements:

- Collapsible navigation.
- Responsive charts.
- Readable metric cards.
- Accessible filters.
- No horizontal page overflow.
- Touch-friendly controls.
- Consistent dark-mode styling.

## 22. Testing requirements

Verify:

- Dashboard removed from public navbar.
- Footer dashboard icon works.
- Unauthenticated access is blocked.
- Authenticated access works.
- Administrative API endpoints are protected.
- Analytics events are recorded correctly.
- Duplicate events are handled.
- Date filters work.
- Language filters work.
- Gameplay statistics are accurate.
- Real-time metrics update correctly.
- CSV export works.
- Empty states work.
- Mobile layouts work.
- Analytics failures do not interrupt gameplay.
- No raw typing input is collected.

## 23. Final delivery standard

The finished dashboard must be a real, functional analytics product, not a static UI demonstration.

It must provide actionable information about:

- Who is visiting TypeStrike at an aggregate level.
- How visitors discover the website.
- Which languages they use.
- Which game modes they prefer.
- How long they play.
- Where they abandon gameplay.
- Whether they return.
- How the product grows over time.

Preserve all existing working gameplay functionality.

Do not introduce gameplay regressions while implementing analytics.

Do not mark this task complete until real event collection, persistent storage, secure dashboard access, accurate visualizations and responsive layouts have been verified.