# FINTECH AI TOOLBOX
# REUSABLE DESIGN SYSTEM
## Component Library, A2UI Contracts & Motion-Ready Architecture

Version: 1.0  
Status: Implementation Specification  
Visual identity: Fintech AI Toolbox  
Technology foundation: React, TypeScript, shadcn/ui, A2UI  
Future motion: Remotion  
Optional advanced visualization: Three.js / React Three Fiber

---

# 1. OBJECTIVE

Build a reusable component library that guarantees visual and behavioral consistency across every Fintech AI Toolbox interface.

Every component must be implemented once, registered, documented, tested and available for reuse.

When a developer or an AI agent requests a component, the system must resolve it to an existing implementation.

The developer should not need to recreate:

- Its visual appearance.
- Its typography.
- Its spacing.
- Its colors.
- Its borders.
- Its gradients.
- Its glow effects.
- Its interaction states.
- Its responsive behavior.
- Its animation integration points.

The library must cover both the dashboard and the editorial experience.

It must include:

1. Layout components.
2. Navigation components.
3. Typography and text components.
4. Labels and metadata.
5. Paragraphs and editorial content.
6. Messages and notifications.
7. Buttons and controls.
8. Metric and data components.
9. Statistical charts.
10. Research and evidence components.
11. Tables and lists.
12. Feedback and loading components.
13. Animation-ready interfaces.

The library is the single source of truth for the visual identity.

# 2. NON-NEGOTIABLE RULE

No duplicated visual implementation.

If a component already exists, new screens must reuse it.

If a new requirement appears, extend the existing component through a documented variant or create a new component when the responsibility is genuinely different.

Do not create a new component merely because a screen requires a different color or spacing.

Every component must have:

- A unique component identifier.
- A TypeScript implementation.
- A documented public API.
- Defined design tokens.
- Defined visual variants.
- Defined interaction states.
- Responsive behavior.
- Accessibility requirements.
- A2UI registration where applicable.
- A motion integration interface.
- Automated tests.
- A visual reference.

# 3. DESIGN FOUNDATION

## 3.1 Brand identity

The system belongs exclusively to Fintech AI Toolbox.

Positioning:

Engineering AI for Financial Systems.

Editorial principles:

Research. Engineering. Evidence.

The interface must feel like a sophisticated technical research environment.

It must not inherit the visual identity of Riffty or Riffty Cloud.

## 3.2 Color tokens

Primary background: #0A1624  
Primary surface: #101F2E  
Elevated surface: #142536  
Selected surface: #172B3B

Teal: #48B9A7  
Cyan: #78BFCB  
Amber: #D9AD68  
Research blue: #7298C9

Primary text: #E8E7DF  
Secondary text: #8295A8  
Muted text: #697889  
Separator: #263747

Semantic colors must be defined separately for success, warning, error, information and neutral states.

Components must consume semantic tokens instead of hardcoding colors.

## 3.3 Typography

Primary family: Roboto.

Thin 100:
- Display titles.
- Large numerical values.
- Chart labels.
- Editorial headlines.

Light 300:
- Paragraphs.
- Descriptions.
- Navigation.
- Component titles.

Regular 400:
- Dense information where readability requires it.

The font must be explicitly loaded and available in both browser and Remotion environments.

Use tabular numerals for measurements, financial values and statistical metrics.

## 3.4 Geometry

The system favors rectangular surfaces.

Default radius:

- None: 0px.
- Extra small: 2px.
- Small: 3px.
- Medium: 5px.
- Large: 7px.

Do not use pill-shaped components as the default.

Borders should be minimal. Prefer surface contrast and spacing.

## 3.5 Effects

All visual effects must be tokenized.

Required effect families:

- Fine gradients.
- Surface highlights.
- Core strokes.
- Soft bloom.
- Ambient glow.
- Focus indicators.
- Hover highlights.
- Selected-state illumination.

Glow must use three independent layers:

1. Crisp visual core.
2. Soft surrounding bloom.
3. Very subtle ambient light.

The core must remain thin and precise.

Each effect must have Off, Subtle and Enhanced configurations where applicable.

# 4. COMPONENT LIBRARY

All components below must be implemented and reusable.

## 4.1 Application and layout components

| Component ID | Component | Responsibility |
|---|---|---|
| FTB-APP-001 | AppShell | Main application structure |
| FTB-LAY-001 | PageContainer | Main page content |
| FTB-LAY-002 | ContentSection | Logical page section |
| FTB-LAY-003 | Panel | Reusable rectangular surface |
| FTB-LAY-004 | PanelHeader | Panel heading and actions |
| FTB-LAY-005 | PanelFooter | Panel metadata and actions |
| FTB-LAY-006 | SplitPanel | Divided content |
| FTB-LAY-007 | ResponsiveGrid | Responsive layout |
| FTB-LAY-008 | Stack | Vertical composition |
| FTB-LAY-009 | InlineGroup | Horizontal composition |
| FTB-LAY-010 | Divider | Fine separator |
| FTB-LAY-011 | CollapsiblePanel | Expandable content |
| FTB-LAY-012 | ContextDrawer | Contextual side panel |
| FTB-LAY-013 | EmptySpace | Controlled layout spacing |

## 4.2 Navigation components

| Component ID | Component | Responsibility |
|---|---|---|
| FTB-NAV-001 | Sidebar | Main navigation |
| FTB-NAV-002 | SidebarGroup | Navigation category |
| FTB-NAV-003 | NavigationItem | Navigation entry |
| FTB-NAV-004 | NavigationIcon | Navigation icon |
| FTB-NAV-005 | Breadcrumbs | Navigation context |
| FTB-NAV-006 | TopBar | Global header |
| FTB-NAV-007 | PageHeader | Page title and actions |
| FTB-NAV-008 | Tabs | Local navigation |
| FTB-NAV-009 | SearchCommand | Global search |
| FTB-NAV-010 | EnvironmentIndicator | Environment status |
| FTB-NAV-011 | UserMenu | User actions |
| FTB-NAV-012 | NotificationCenter | Notifications |

## 4.3 Typography and editorial components

This family is essential because the Fintech AI Toolbox is also a technical publication.

| Component ID | Component | Responsibility |
|---|---|---|
| FTB-TXT-001 | DisplayTitle | Large editorial title |
| FTB-TXT-002 | PageTitle | Page heading |
| FTB-TXT-003 | SectionTitle | Section heading |
| FTB-TXT-004 | ComponentTitle | Component heading |
| FTB-TXT-005 | Subtitle | Supporting title |
| FTB-TXT-006 | Paragraph | Standard paragraph |
| FTB-TXT-007 | LeadParagraph | Introductory paragraph |
| FTB-TXT-008 | SmallText | Secondary text |
| FTB-TXT-009 | Caption | Supporting caption |
| FTB-TXT-010 | Eyebrow | Small uppercase heading |
| FTB-TXT-011 | InlineCode | Inline technical code |
| FTB-TXT-012 | CodeBlock | Formatted code |
| FTB-TXT-013 | Blockquote | Quoted content |
| FTB-TXT-014 | Footnote | Footnote |
| FTB-TXT-015 | Citation | Reference and citation |
| FTB-TXT-016 | MetadataLine | Author, date and category |
| FTB-TXT-017 | NumberValue | Formatted numerical value |
| FTB-TXT-018 | HighlightText | Highlighted text |
| FTB-TXT-019 | TextLink | Inline link |
| FTB-TXT-020 | ListContent | Standard editorial list |

Every text component must define:

- Typography token.
- Font weight.
- Font size.
- Line height.
- Letter spacing.
- Color.
- Maximum width where appropriate.
- Responsive behavior.
- Optional animation slot.

Paragraphs must not be recreated with arbitrary typography in individual screens.

## 4.4 Labels and metadata

| Component ID | Component | Responsibility |
|---|---|---|
| FTB-LBL-001 | Label | Standard label |
| FTB-LBL-002 | FieldLabel | Form field label |
| FTB-LBL-003 | StatusBadge | Status indication |
| FTB-LBL-004 | CategoryBadge | Content category |
| FTB-LBL-005 | MetricLabel | Metric description |
| FTB-LBL-006 | MetadataLabel | Secondary metadata |
| FTB-LBL-007 | Tag | Content classification |
| FTB-LBL-008 | Counter | Numeric counter |
| FTB-LBL-009 | VersionLabel | Version metadata |
| FTB-LBL-010 | DateLabel | Date and time |

Labels must have standardized sizes, colors, spacing and variants.

A label must never become visually inconsistent because it was implemented independently.

## 4.5 Messages and feedback

| Component ID | Component | Responsibility |
|---|---|---|
| FTB-MSG-001 | InfoMessage | Informational message |
| FTB-MSG-002 | SuccessMessage | Successful operation |
| FTB-MSG-003 | WarningMessage | Warning |
| FTB-MSG-004 | ErrorMessage | Error |
| FTB-MSG-005 | ToastMessage | Temporary notification |
| FTB-MSG-006 | InlineMessage | Contextual message |
| FTB-MSG-007 | EmptyState | No available data |
| FTB-MSG-008 | LoadingState | Loading feedback |
| FTB-MSG-009 | ProgressMessage | Operation progress |
| FTB-MSG-010 | ConfirmationMessage | Confirmation |
| FTB-MSG-011 | ValidationMessage | Input validation |
| FTB-MSG-012 | SystemNotice | System-level notice |

Every message must support:

- Severity.
- Title.
- Description.
- Optional icon.
- Optional action.
- Dismissibility where appropriate.
- Accessibility announcement behavior.
- Optional animation slot.

Messages should use restrained backgrounds and minimal borders.

## 4.6 Controls and actions

| Component ID | Component | Responsibility |
|---|---|---|
| FTB-CTL-001 | Button | Primary action |
| FTB-CTL-002 | SecondaryButton | Secondary action |
| FTB-CTL-003 | GhostButton | Minimal action |
| FTB-CTL-004 | IconButton | Icon action |
| FTB-CTL-005 | TextInput | Text input |
| FTB-CTL-006 | SearchInput | Search |
| FTB-CTL-007 | Select | Single selection |
| FTB-CTL-008 | MultiSelect | Multiple selection |
| FTB-CTL-009 | DatePicker | Date selection |
| FTB-CTL-010 | DateRangePicker | Period selection |
| FTB-CTL-011 | Checkbox | Boolean selection |
| FTB-CTL-012 | RadioGroup | Exclusive selection |
| FTB-CTL-013 | Switch | Boolean toggle |
| FTB-CTL-014 | SegmentedControl | Compact mode selection |
| FTB-CTL-015 | Slider | Numeric range |
| FTB-CTL-016 | Pagination | Page navigation |
| FTB-CTL-017 | FilterButton | Filter activation |
| FTB-CTL-018 | ActionMenu | Contextual actions |

All controls must have defined default, hover, focus, active, selected, disabled, loading and error states where relevant.

## 4.7 Metric and data components

| Component ID | Component | Responsibility |
|---|---|---|
| FTB-DAT-001 | MetricCard | KPI container |
| FTB-DAT-002 | MetricValue | Main numerical value |
| FTB-DAT-003 | MetricDelta | Variation |
| FTB-DAT-004 | MetricTrend | Trend indicator |
| FTB-DAT-005 | MetricComparison | Period comparison |
| FTB-DAT-006 | MetricSparkline | Small trend visualization |
| FTB-DAT-007 | ProgressIndicator | Progress |
| FTB-DAT-008 | StatusIndicator | Operational state |
| FTB-DAT-009 | DataTable | Structured data |
| FTB-DAT-010 | DataList | Compact data list |
| FTB-DAT-011 | DataRow | Reusable data row |
| FTB-DAT-012 | DataCell | Reusable data cell |
| FTB-DAT-013 | DataLegend | Data legend |
| FTB-DAT-014 | DataTooltip | Data details |
| FTB-DAT-015 | DataAnnotation | Data annotation |

## 4.8 Chart components

Every chart must be a reusable component with a shared chart configuration system.

### Time-series

- FTB-CHT-001: LineChart
- FTB-CHT-002: AreaChart
- FTB-CHT-003: StackedAreaChart
- FTB-CHT-004: MultiSeriesChart
- FTB-CHT-005: ThresholdChart
- FTB-CHT-006: ControlChart

### Distribution

- FTB-CHT-007: Histogram
- FTB-CHT-008: DensityPlot
- FTB-CHT-009: BoxPlot
- FTB-CHT-010: ViolinPlot
- FTB-CHT-011: ECDFChart
- FTB-CHT-012: PercentileChart

### Relationships

- FTB-CHT-013: ScatterPlot
- FTB-CHT-014: BubbleChart
- FTB-CHT-015: CorrelationMatrix
- FTB-CHT-016: RegressionPlot
- FTB-CHT-017: ResidualPlot

### Composition

- FTB-CHT-018: DonutChart
- FTB-CHT-019: PieChart
- FTB-CHT-020: StackedBarChart
- FTB-CHT-021: WaterfallChart
- FTB-CHT-022: Treemap
- FTB-CHT-023: SankeyDiagram

### Operational

- FTB-CHT-024: Heatmap
- FTB-CHT-025: AnomalyTimeline
- FTB-CHT-026: LatencyDistribution
- FTB-CHT-027: AvailabilityTimeline
- FTB-CHT-028: ResourceUtilization
- FTB-CHT-029: BenchmarkComparison

### Financial and quantitative

- FTB-CHT-030: CandlestickChart
- FTB-CHT-031: ReturnDistribution
- FTB-CHT-032: DrawdownChart
- FTB-CHT-033: RiskReturnScatter
- FTB-CHT-034: SensitivityChart

Not every chart needs to appear on the dashboard's initial screen. However, the chart library must make them available for future research and analytical experiences.

## 4.9 Chart supporting components

| Component ID | Component | Responsibility |
|---|---|---|
| FTB-CHT-035 | ChartFrame | Shared chart container |
| FTB-CHT-036 | ChartHeader | Title and actions |
| FTB-CHT-037 | ChartLegend | Series legend |
| FTB-CHT-038 | ChartAxis | Axis configuration |
| FTB-CHT-039 | ChartGrid | Gridlines |
| FTB-CHT-040 | ChartTooltip | Interactive tooltip |
| FTB-CHT-041 | ChartAnnotation | Analytical annotation |
| FTB-CHT-042 | ChartThreshold | Reference threshold |
| FTB-CHT-043 | ChartBrush | Range selection |
| FTB-CHT-044 | ChartEmptyState | Missing data |
| FTB-CHT-045 | ChartLoadingState | Loading chart |

All charts must share the same palette, typography, spacing, axis conventions, tooltip appearance and effects.

## 4.10 Research and evidence components

| Component ID | Component | Responsibility |
|---|---|---|
| FTB-RSC-001 | ResearchHeader | Research heading |
| FTB-RSC-002 | ResearchMetadata | Research metadata |
| FTB-RSC-003 | InsightCard | Main finding |
| FTB-RSC-004 | EvidencePanel | Supporting evidence |
| FTB-RSC-005 | MethodologyPanel | Methodology |
| FTB-RSC-006 | BenchmarkSummary | Benchmark overview |
| FTB-RSC-007 | BenchmarkResult | Individual result |
| FTB-RSC-008 | ExperimentCard | Experiment summary |
| FTB-RSC-009 | FindingList | Research findings |
| FTB-RSC-010 | CitationList | References |
| FTB-RSC-011 | ConfidenceIndicator | Confidence |
| FTB-RSC-012 | ResearchTimeline | Research events |
| FTB-RSC-013 | ExecutiveSummary | Executive summary |
| FTB-RSC-014 | ComparisonPanel | Comparative analysis |
| FTB-RSC-015 | ConclusionPanel | Research conclusion |

# 5. COMPONENT IMPLEMENTATION CONTRACT

Every component must follow the same implementation structure.

Example:

MetricCard:

```text
MetricCard/
  MetricCard.tsx
  MetricCard.types.ts
  MetricCard.styles.ts
  MetricCard.schema.json
  MetricCard.motion.ts
  MetricCard.test.tsx
  MetricCard.stories.tsx
  index.ts
```

Not every component requires a separate CSS file. Tokens and variants should be preferred over duplicated styles.

The component must expose a stable public API.

Example:

```ts
type MetricCardProps = {
  title: string;
  value: number | string;
  unit?: string;
  delta?: number;
  description?: string;

  variant?: "default" | "highlight";
  size?: "compact" | "default" | "large";

  status?: "neutral" | "success" | "warning" | "error";

  loading?: boolean;
  disabled?: boolean;

  motion?: MotionConfig;
};
```

A component must not expose arbitrary styling properties that allow consumers to break the design system.

# 6. A2UI COMPONENT REGISTRY

A2UI must expose the approved component catalog.

The catalog should map each registered component to its React implementation.

Conceptual registry:

```text
FTB COMPONENT REGISTRY
  |
  +-- Layout
  +-- Navigation
  +-- Typography
  +-- Labels
  +-- Messages
  +-- Controls
  +-- Metrics
  +-- Charts
  +-- Research
  +-- Evidence
```

Every A2UI component must define:

- Component type.
- Schema.
- Required properties.
- Optional properties.
- Allowed children.
- Data bindings.
- Supported actions.
- Accessibility behavior.
- Version.
- Renderer implementation.

Example:

```text
A2UI: FTBMetricCard
       |
       v
React: MetricCard
       |
       v
Design Tokens
       |
       v
Fintech AI Toolbox appearance
```

A2UI should not create a second visual component library.

It should expose the existing library through a validated interface.

Agents must not generate arbitrary CSS, HTML or executable JavaScript.

# 7. ANIMATION-READY COMPONENT CONTRACT

Animation is intentionally not implemented as part of this initial foundation.

However, every component must reserve a consistent motion integration interface.

This is important because the same component library will later be used to produce videos.

## 7.1 Motion configuration

```ts
type MotionConfig = {
  enabled?: boolean;

  preset?: string;

  duration?: number;
  delay?: number;
  easing?: string;

  stagger?: number;

  direction?: "up" | "down" | "left" | "right";

  reducedMotion?: boolean;
};
```

## 7.2 Motion states

Where relevant, components should support:

```text
static
entering
visible
updating
highlighted
exiting
```

These are animation states, not replacements for functional states such as loading or error.

## 7.3 Reserved animation capabilities

Each component should declare:

- Whether it can animate.
- Which visual properties can animate.
- Which states are available.
- Whether it supports stagger.
- Whether it can be used in a Remotion composition.
- Whether it requires a deterministic frame input.

Examples:

| Component | Future animation |
|---|---|
| Paragraph | Reveal or fade |
| DisplayTitle | Reveal |
| MetricValue | Count-up |
| MetricCard | Entrance |
| LineChart | Line drawing |
| Histogram | Bar growth |
| ScatterPlot | Point reveal |
| Heatmap | Cell reveal |
| DonutChart | Arc progression |
| DataTable | Row reveal |
| InsightCard | Highlight |
| BenchmarkComparison | Before/after transition |
| ResearchTimeline | Sequential reveal |

## 7.4 Remotion compatibility

Components must separate:

1. Data.
2. Visual presentation.
3. Animation state.

The visual component should not depend directly on the browser clock.

For deterministic video rendering, animation progress must be controllable through an explicit frame or progress input.

Example:

```ts
type AnimationProgress = {
  progress: number;
  frame?: number;
  fps?: number;
};
```

Remotion compositions can then reuse the same components with controlled animation progress.

Interactive dashboard behavior and video timeline behavior must remain separate concerns.

## 7.5 Three.js compatibility

The default chart implementation should remain 2D.

Three.js should only be used for specialized 3D visualizations.

A component may declare an optional spatial renderer, but must not require Three.js simply to function.

# 8. IMPLEMENTATION TECHNOLOGY

## React and TypeScript

Application and component foundation.

## shadcn/ui

Accessible primitive components.

Use it for:

- Buttons.
- Inputs.
- Dialogs.
- Selectors.
- Tabs.
- Tables.
- Tooltips.
- Popovers.
- Menus.
- Switches.

Customize all relevant styles through Fintech AI Toolbox tokens.

## A2UI

Agent-to-interface protocol.

Use a versioned catalog to expose the approved component library.

## SVG

Primary technology for fine-grained 2D charts and controlled glow effects.

## Remotion

Future timeline-based animations and video production.

## Three.js / React Three Fiber

Optional advanced spatial visualization.

# 9. QUALITY GUARANTEES

A component is not considered ready merely because it renders.

It must pass the following requirements:

1. Visual consistency.
2. TypeScript correctness.
3. Accessibility.
4. Responsive behavior.
5. State coverage.
6. Interaction tests.
7. Visual regression tests.
8. A2UI schema validation where applicable.
9. Motion contract validation.
10. Documentation and usage examples.

Each component must have a visual reference demonstrating its supported variants and states.

A component cannot be registered as production-ready until its required tests pass.

# 10. DEFINITION OF DONE

The Design System is ready for dashboard development when:

- Every dashboard element maps to an existing component.
- Every paragraph and text style has a reusable implementation.
- Every label and message has a reusable implementation.
- Every control has standardized variants and states.
- Every chart has a reusable implementation.
- Every component uses shared tokens.
- No screen needs custom visual styling for standard elements.
- The A2UI registry resolves approved component types.
- Components expose their motion integration interfaces.
- Remotion can reuse the visual components without rebuilding them.

# 11. FINAL PRINCIPLE

The Fintech AI Toolbox must have one visual language, one component library and one source of truth.

The dashboard, research articles, analytical reports and future videos must all use the same underlying visual components.

A component is designed once, implemented once, tested once and reused everywhere.

Animation will be added on top of this foundation.

The goal is not to create a dashboard that looks consistent.

The goal is to create a complete visual engineering system that makes consistency the default behavior of every future Fintech AI Toolbox experience.
