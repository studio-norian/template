# Hooks: Selection, Contracts and Complete Coverage

The [hooks catalog](catalog.md#hooks) links every one of the 83 hook topic pages plus
package setup. Read the selected page's Definition, examples, options and limitations.
Some pages contain multiple exports; the table below includes those important aliases
and related helpers rather than equating page titles with actual export names.

Project routing: useDisclosure and similar hooks may own local presentation state.
Use RHF for form drafts, Query for asynchronous data and Zustand for shared persisted
preferences. useFetch/useLocalStorage are library capabilities, not competing defaults.
Keep i18next's selected language authoritative over browser-language hints. Use one
color-scheme preference writer; see [stack integration](../../../docs/stack-integration.md).

## State and collections

| Hooks | Choose for / caveat |
| --- | --- |
| useDisclosure | Boolean state with open/close/toggle/set and change callbacks; useful for overlays. |
| useToggle, useCounter | Cycle predefined options or bounded counter transitions. |
| useInputState | Handler accepting native input events or direct values; verify checkbox semantics separately. |
| useSetState | Shallow merge object state; not nested merging or array/primitive state. |
| useListState | Append/prepend/insert/remove/reorder/update list values through supplied handlers. |
| useMap, useSet | Reactive wrappers whose documented mutation methods trigger updates; ordinary Map/Set mutation in React state does not. |
| useSelection | Item selection helpers; inspect ID/equality contract and reconcile changed data. |
| useQueue | Bounded visible state plus queued items, not a durable background job system. |
| usePagination | Controlled/uncontrolled page/range calculation, siblings and boundaries. |
| useStateHistory | Value history with back/forward; use immutable values and define reset/retention. |
| usePrevious | Previous render value, initially undefined. |
| useValidatedState | Current value, validity and last valid value; not a replacement for full form lifecycle. |
| useUncontrolled | Implement value/defaultValue/onChange components without switching ownership. |

Sources: [disclosure](upstream/hooks-use-disclosure.md), [list state](upstream/hooks-use-list-state.md),
[selection](upstream/hooks-use-selection.md), [uncontrolled](upstream/hooks-use-uncontrolled.md).

## Timing and lifecycle

| Hooks | Contract |
| --- | --- |
| useDebouncedValue | Delay a derived value while keeping immediate controlled input state; read cancel/flush API. |
| useDebouncedState | Debounced state for uncontrolled inputs; immediate raw value isn't exposed the same way. |
| useDebouncedCallback | Debounce work; choose leading/maxWait/flushOnUnmount and cancel semantics deliberately. |
| useThrottledValue, useThrottledState, useThrottledCallback | Limit frequency rather than waiting for silence; check final update behavior. |
| useInterval, useTimeout | Start/stop or clear timers; autoInvoke is an explicit option. |
| useDidUpdate | Effect skipping initial mount; not a general cancellation mechanism. |
| useShallowEffect | Shallow dependency comparison; doesn't deeply compare object graphs. |
| useIsomorphicEffect | Layout-effect-compatible environment routing; doesn't allow browser globals during SSR render. |
| useMounted, useIsFirstRender | Lifecycle flags; don't use them to conceal avoidable hydration mismatches. |
| useForceUpdate, useLogger | Imperative rerender/debugging tools; prefer explicit reactive state and remove noisy diagnostics. |

Cancel obsolete work, invalidate stale async results and choose whether pending
debounced saves flush on unmount. A search debounce does not abort an already running
request. Strict Mode mount/unmount checks must not duplicate subscriptions or commits.

## Focus, keyboard and refs

| Hooks / helpers | Contract |
| --- | --- |
| useActiveElement | Reactive focused element, including documented shadow/removal handling. |
| useFocusWithin, useHover | Detect subtree focus or pointer hover; CSS pseudo-classes often suffice for styling. |
| useFocusTrap, useFocusReturn | Trap inside a node and restore previous focus; prefer built-in modal behavior. |
| useClickOutside | Outside events with nodes/enabled/capture options; include portal targets where needed. |
| useHotkeys, getHotkeyHandler | Global or element handlers; respect ignored text inputs/contenteditable and OS mod key. |
| useRovingIndex | Single tab stop with arrow/grid/RTL/disabled-item navigation; assign returned item props. |
| useId | Accessibility associations with optional static ID; inspect SSR/version behavior, not persistence identity. |
| useMergedRef, mergeRefs, assignRef | Combine refs without losing forwarded refs or callback-ref cleanup. |

Source notes: [roving index](upstream/hooks-use-roving-index.md) is in llms.txt but
missing from the consulted sitemap. [useId](upstream/hooks-use-id.md) prose simplifies
behavior: inspected source seeds from React useId and changes to a generated ID after
mount. Use it for paired label/input IDs, not saved entity keys or a never-changing
external ID. See [source verification](sources.md).

## Measurement, scrolling and gestures

| Hooks | Contract |
| --- | --- |
| useElementSize, useResizeObserver | Size or full content rectangle; attach returned ref and expect zero initial SSR measurements. |
| useIntersection, useInViewport | Observer entry/options versus simple visibility; set correct root and threshold. |
| useViewportSize, useWindowScroll | Viewport dimensions or scroll position/control; don't confuse window with an inner ScrollArea. |
| useScrollIntoView | Target/scrollable refs, axis, offset, cancellation and reduced-motion handling. |
| useScrollSpy | Heading selection and active index; choose scroll host and reinitialize dynamic headings. |
| useScrollDirection, useHeadroom | Direction or header visibility; v9 headroom returns { pinned, scrollProgress }. |
| useScroller | Horizontal scroll state, controls and optional drag interaction. |
| useMouse, useMousePosition | v9 element-relative ref hook versus document mouse position. |
| useMove, useRadialMove | Normalized x/y or radial pointer movement; supply keyboard semantics for custom controls. |
| useDrag, useLongPress | Pointer gestures/thresholds and cancellation; avoid hijacking normal text selection/scroll. |
| useSplitter | Pane sizes/constraints, keyboard handles and controlled changes; read CSS-unit semantics. |
| useFloatingWindow | Drag handles, bounds and axis lock; ensure the area remains reachable after resize. |
| useCollapse, useHorizontalCollapse | Height/width animation; spread getCollapseProps including its ref. |
| useTextSelection | Current DOM text selection; distinct from selected list records. |

Sources: [mouse](upstream/hooks-use-mouse.md), [splitter](upstream/hooks-use-splitter.md),
[drag](upstream/hooks-use-drag.md), [collapse](upstream/hooks-use-collapse.md).

## Browser and external state

| Hooks / related exports | Contract |
| --- | --- |
| useMediaQuery, useColorScheme, useReducedMotion | System/browser queries with SSR initial values; useColorScheme is not Mantine's persisted scheme manager. |
| useBrowserLanguage, usePreferredLanguages | Browser preferences and change events; use explicit app locale when the user selected one. |
| useOs, useOrientation | Environment hints; unknown/undetermined initial values are normal. |
| useNetwork | Online/connection hints, not proof that an API is reachable; connection fields have limited support. |
| useDocumentVisibility, useIdle, usePageLeave | Visibility, activity and pointer departure; not guaranteed window-close/save notifications. |
| useDocumentTitle, useFavicon | Client document effects; prefer Next metadata for static page metadata. |
| useWindowEvent, useEventListener | Window or ref-node events with cleanup; preserve options and correct target. |
| useMutationObserver, useMutationObserverTarget | v9 ref observer versus explicit external target; avoid observing your own updates in a loop. |
| useLocalStorage, useSessionStorage | Serialized state/default/remove; validate stored data and choose initial read timing. |
| readLocalStorageValue, readSessionStorageValue | Imperative reads; without defaults v9 types include undefined. |
| useHash | URL hash state/events; coordinate router ownership/history and SSR defaults. |
| useFetch | GET data/loading/error/refetch/abort; validate response data, handle races and use the real remote boundary. |
| useClipboard | Copy/error/copied state with secure-context and WebView constraints. |
| useFileDialog | Browser File selection; it is not Tauri's native filesystem dialog API. |
| useEyeDropper | Feature-detect availability; no assumption of universal Safari/WebView support. |
| useFullscreenDocument, useFullscreenElement | v9 split APIs; catch rejection and verify WebView support separately from native window fullscreen. |
| useMask, formatMask, unformatMask, isMaskComplete | Masked/raw input, tokens and completion; validate actual domain data separately. |

Some fullscreen/mouse/mutation-observer page prose still describes older signatures.
Use the v9 migration and inspected exports recorded in [sources](sources.md), then
check installed declarations. Related core hooks (useMantineTheme, useMantineColorScheme,
useComputedColorScheme, useDirection, useCombobox, useTree, modal stack controllers)
belong to their corresponding provider/component pages; they are also retained there.
