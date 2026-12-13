type S=string|null;
export interface ContourAPI{__loaded:true;version:string;toast:(m:string)=>void;setScheme:(s:'dark'|'light')=>void;scrollTo:(id:string|HTMLElement)=>void;copy:(t:string)=>Promise<void>;format:{number:(value:any,format?:string,locale?:string)=>string;time:(value:any,locale?:string)=>string;locale:(locale?:string)=>string;};chart:{scale:(d:[number,number],r:[number,number])=>(v:number)=>number;ticks:(min:number,max:number,c:number)=>number[];datum:(x:number,y:number)=>{x:number;y:number};};commands:{register:(cmd:{title:string;hint?:S;icon?:S;shortcut?:S;run:()=>void})=>void;list:()=>Array<{title:string;hint:S;icon:S;shortcut:S|null}>;};}

export interface ContourProps{action?:S;actions?:S;after?:S;anchor?:S;answer?:S;area?:S;article?:S;attribution?:S;"attribution-mark"?:S;axis?:S;"axis-x"?:S;"axis-y"?:S;before?:S;body?:S;brand?:S;canvas?:S;cells?:S;center?:S;chrome?:S;closable?:S;color?:S;cols?:S;columns?:S;command?:S;controls?:S;copyable?:S;count?:S;current?:S;date?:S;delta?:S;demo?:S;desc?:S;direction?:S;divider?:S;do?:S;dont?:S;dot?:S;empty?:S;error?:S;hint?:S;href?:S;icon?:S;index?:S;instrument?:S;items?:S;key?:S;label?:S;lede?:S;legend?:S;line?:S;links?:S;live?:S;max?:S;media?:S;message?:S;method?:S;min?:S;name?:S;needle?:S;next?:S;no?:S;nodes?:S;norm?:S;note?:S;options?:S;pages?:S;placeholder?:S;point?:S;points?:S;prev?:S;prompt?:S;question?:S;quote?:S;ramp?:S;removable?:S;required?:S;reverse?:S;rings?:S;rows?:S;scale?:S;separator?:S;series?:S;shortcut?:S;size?:S;state?:S;status?:S;steps?:S;subtitle?:S;summary?:S;tabs?:S;tag?:S;text?:S;title?:S;type?:S;unit?:S;value?:S;variant?:S;viewport?:S;yes?:S;}

export interface ContourElement extends HTMLElement{}

export interface ContourFormElementBase extends ContourElement{}

export interface ContourDataElement extends ContourElement{}
export interface ContourMapCapabilities{pitch:boolean;terrain:boolean;keyboardNav:boolean;featureState:boolean;threeD:boolean;bearing:boolean;}
export interface ContourMapViewport{west?:number;south?:number;east?:number;north?:number;zoom?:number;center?:{lng:number;lat:number}|[number,number];}

export interface ContourAccordionElement extends ContourElement{items?:S;exclusive?:boolean;src?:S;}
export interface ContourActivityElement extends ContourElement{items?:S;src?:S;}
export interface ContourActivityFeedElement extends ContourElement{items?:S;filter?:S;"unread-only"?:boolean;}
export interface ContourAdvancedElement extends ContourElement{}
export interface ContourAffordanceElement extends ContourElement{name?:S;note?:S;demo?:S;}
export interface ContourAffordancesElement extends ContourElement{name?:S;}
export interface ContourAlertElement extends ContourElement{body?:S;variant?:S;icon?:S;closable?:boolean;action?:S;actions?:S;}
export interface ContourAnalysisStackElement extends ContourElement{heading?:S;}
export interface ContourAnchorElement extends ContourElement{href?:S;label?:S;}
export interface ContourAnimationControlsElement extends ContourElement{playing?:boolean;speed?:S;progress?:S;min?:S;max?:S;loop?:boolean;step?:S;markers?:S;}
export interface ContourAnnotationElement extends ContourElement{label?:S;x?:S;y?:S;kind?:S;locked?:boolean;}
export interface ContourAppElement extends ContourElement{}
export interface ContourAvatarElement extends ContourElement{name?:S;size?:S;variant?:S;src?:S;status?:S;}
export interface ContourAvatarGroupElement extends ContourElement{items?:S;max?:number;}
export interface ContourAxisElement extends ContourDataElement{orientation?:S;values?:S;ticks?:S;format?:S;locale?:S;min?:S;max?:S;src?:S;}
export interface ContourBadgeFullElement extends ContourElement{variant?:S;label?:S;size?:S;removable?:boolean;}
export interface ContourBadgeOverflowElement extends ContourElement{count?:S;max?:S;}
export interface ContourBannerElement extends ContourElement{message?:S;variant?:S;}
export interface ContourBasemapSwitcherElement extends ContourElement{items?:S;value?:S;label?:S;}
export interface ContourBivariateElement extends ContourDataElement{size?:S;axisX?:S;axisY?:S;colors?:S;selected?:S;}
export interface ContourBivariateLegendElement extends ContourElement{size?:S;axisX?:S;axisY?:S;colors?:S;selected?:S;}
export interface ContourBrandElement extends ContourElement{name?:S;tag?:S;}
export interface ContourBreadcrumbElement extends ContourElement{items?:S;separator?:S;max?:number;label?:S;src?:S;}
export interface ContourBrownoutElement extends ContourElement{level?:S;}
export interface ContourBrushElement extends ContourDataElement{start?:S;end?:S;min?:S;max?:S;src?:S;}
export interface ContourBtnElement extends ContourElement{variant?:S;size?:S;color?:S;label?:S;disabled?:boolean;}
export interface ContourBtnGroupElement extends ContourElement{}
export interface ContourCalendarElement extends ContourElement{value?:S;month?:S;year?:S;range?:boolean;start?:S;end?:S;}
export interface ContourCalloutElement extends ContourElement{variant?:S;icon?:S;closable?:boolean;}
export interface ContourCardElement extends ContourElement{variant?:S;}
export interface ContourCarouselElement extends ContourElement{items?:S;index?:S;autoplay?:S;paused?:boolean;}
export interface ContourCatchmentElement extends ContourDataElement{label?:S;area?:S;center?:S;src?:S;}
export interface ContourCategoryElement extends ContourDataElement{items?:S;selected?:S;label?:S;"list-label"?:S;src?:S;note?:S;limit?:S;sort?:S;format?:S;locale?:S;unit?:S;}
export interface ContourChangelogElement extends ContourElement{src?:S;max?:number;}
export interface ContourChartElement extends ContourDataElement{series?:S;spec?:S;axis?:S;color?:S;colors?:S;label?:S;legend?:S;renderer?:S;zoomable?:boolean;brush?:boolean;note?:S;annotations?:S;"mean-marker"?:boolean;"median-marker"?:boolean;"bucket-count"?:S;"limit-values"?:S;}
export interface ContourChartGridElement extends ContourElement{series?:S;layout?:S;src?:S;}
export interface ContourCheckElement extends ContourFormElementBase{label?:S;name?:S;value?:S;required?:boolean;type?:S;checked?:boolean;indeterminate?:boolean;disabled?:boolean;error?:S;help?:S;}
export interface ContourCheckboxGroupElement extends ContourElement{legend?:S;name?:S;options?:S;items?:S;value?:S;required?:boolean;disabled?:boolean;}
export interface ContourChipFullElement extends ContourElement{variant?:S;key?:S;value?:S;live?:boolean;}
export interface ContourCodeElement extends ContourElement{copyable?:boolean;numbered?:boolean;}
export interface ContourCodeTabsElement extends ContourElement{tabs?:S;src?:S;}
export interface ContourColorPickerElement extends ContourFormElementBase{value?:S;label?:S;disabled?:boolean;required?:boolean;error?:S;help?:S;alpha?:boolean;presets?:S;}
export interface ContourColumnPickerElement extends ContourElement{columns?:S;label?:S;}
export interface ContourComboboxElement extends ContourFormElementBase{options?:S;items?:S;placeholder?:S;label?:S;"list-label"?:S;autocomplete?:S;value?:S;multiple?:boolean;virtual?:boolean;src?:S;disabled?:boolean;required?:boolean;name?:S;}
export interface ContourCommandPaletteElement extends ContourElement{open?:boolean;items?:S;query?:S;presentation?:S;}
export interface ContourCompareElement extends ContourElement{no?:S;text?:S;yes?:S;src?:S;}
export interface ContourComparisonElement extends ContourElement{divider?:S;value?:S;beforeSrc?:S;afterSrc?:S;}
export interface ContourCompassFullElement extends ContourElement{label?:S;needle?:S;src?:S;}
export interface ContourContextMenuElement extends ContourElement{items?:S;trigger?:S;label?:S;}
export interface ContourContourPlotElement extends ContourElement{values?:S;levels?:S;label?:S;}
export interface ContourCoordinateElement extends ContourElement{value?:S;format?:S;locale?:S;precision?:S;live?:S;label?:S;src?:S;}
export interface ContourCtaElement extends ContourElement{text?:S;actions?:S;}
export interface ContourDashFreshnessElement extends ContourDataElement{label?:S;value?:S;format?:S;locale?:S;}
export interface ContourDashKpiRowElement extends ContourDataElement{items?:S;}
export interface ContourDashShellElement extends ContourElement{"data-url-state"?:S;}
export interface ContourDashToolbarElement extends ContourElement{actions?:S;}
export interface ContourDashboardGridElement extends ContourElement{cols?:S;gap?:S;"data-spatial-nav"?:boolean;}
export interface ContourDataExportElement extends ContourElement{data?:S;format?:S;filename?:S;label?:S;scope?:S;crs?:S;provenance?:S;selected?:S;}
export interface ContourDataGridElement extends ContourDataElement{columns?:S;rows?:S;page?:S;filter?:S;"page-size"?:S;resizable?:boolean;virtual?:boolean;"row-height"?:S;label?:S;loading?:S;error?:S;empty?:S;}
export interface ContourDataQualityElement extends ContourElement{label?:S;completeness?:number;freshness?:number;accuracy?:number;variant?:S;checks?:S;empty?:S;}
export interface ContourDataTableElement extends ContourDataElement{columns?:S;rows?:S;page?:number;pageSize?:number;}
export interface ContourDatamarkElement extends ContourElement{value?:S;unit?:S;label?:S;format?:S;locale?:S;}
export interface ContourDatePickerElement extends ContourFormElementBase{value?:S;range?:boolean;rangeStart?:S;rangeEnd?:S;label?:S;disabled?:boolean;error?:S;help?:S;time?:boolean;min?:S;max?:S;locale?:S;}
export interface ContourDateRangeElement extends ContourFormElementBase{start?:S;end?:S;label?:S;time?:boolean;min?:S;max?:S;locale?:S;name?:S;required?:boolean;disabled?:boolean;}
export interface ContourDeltaElement extends ContourDataElement{value?:S;direction?:S;src?:S;}
export interface ContourDensityToggleElement extends ContourElement{value?:S;label?:S;}
export interface ContourDestructiveHintElement extends ContourElement{text?:S;}
export interface ContourDialogElement extends ContourElement{size?:S;}
export interface ContourDiffElement extends ContourElement{}
export interface ContourDisclosureElement extends ContourElement{summary?:S;icon?:S;}
export interface ContourDividerElement extends ContourElement{label?:S;orientation?:S;}
export interface ContourDoDontElement extends ContourElement{do?:S;dont?:S;}
export interface ContourDocsNavElement extends ContourElement{items?:S;src?:S;}
export interface ContourDocsShellElement extends ContourElement{lede?:S;article?:S;}
export interface ContourDonutElement extends ContourDataElement{value?:S;values?:S;items?:S;label?:S;color?:S;src?:S;note?:S;}
export interface ContourDonutGlyphElement extends ContourElement{size?:S;value?:S;color?:S;strokeWidth?:S;bgColor?:S;}
export interface ContourDotElement extends ContourElement{variant?:S;live?:boolean;}
export interface ContourDrawerElement extends ContourElement{body?:S;size?:S;mode?:S;}
export interface ContourDropIndicatorElement extends ContourElement{label?:S;open?:boolean;}
export interface ContourDropZoneElement extends ContourElement{label?:S;}
export interface ContourDropdownElement extends ContourElement{label?:S;items?:S;}
export interface ContourElevationElement extends ContourElement{points?:S;series?:S;unit?:S;"distance-unit"?:S;label?:S;color?:S;path?:S;}
export interface ContourEmptyElement extends ContourElement{state?:S;body?:S;action?:S;icon?:S;illustration?:S;}
export interface ContourErrorBoundaryElement extends ContourElement{fallback?:S;error?:S;}
export interface ContourExpandableElement extends ContourElement{summary?:S;}
export interface ContourFabElement extends ContourElement{label?:S;icon?:S;}
export interface ContourFaqElement extends ContourElement{question?:S;answer?:S;items?:S;src?:S;}
export interface ContourFeatureElement extends ContourElement{index?:S;body?:S;}
export interface ContourFeatureInspectorElement extends ContourElement{open?:boolean;data?:S;units?:S;types?:S;confidence?:S;}
export interface ContourFieldElement extends ContourElement{label?:S;hint?:S;error?:S;placeholder?:S;type?:S;required?:boolean;name?:S;value?:S;disabled?:boolean;customError?:S;min?:S;max?:S;step?:S;pattern?:S;minlength?:S;maxlength?:S;}
export interface ContourFieldGroupElement extends ContourElement{label?:S;hint?:S;error?:S;required?:boolean;}
export interface ContourFieldsetElement extends ContourElement{legend?:S;disabled?:boolean;}
export interface ContourFileTreeElement extends ContourElement{items?:S;}
export interface ContourFileUploadElement extends ContourFormElementBase{label?:S;accept?:S;multiple?:boolean;progress?:S;name?:S;}
export interface ContourFilterBarElement extends ContourElement{label?:S;"input-label"?:S;"toolbar-label"?:S;value?:S;divider?:S;items?:S;src?:S;count?:S;clearable?:S;scope?:S;}
export interface ContourFilterPillElement extends ContourElement{key?:S;value?:S;removable?:boolean;}
export interface ContourFlagElement extends ContourElement{variant?:S;label?:S;}
export interface ContourFlowMapElement extends ContourDataElement{label?:S;nodes?:S;flows?:S;edges?:S;src?:S;}
export interface ContourFooterElement extends ContourElement{brand?:S;note?:S;links?:S;cols?:S;}
export interface ContourFormElement extends ContourElement{submitting?:boolean;error?:S;summary?:S;submitLabel?:S;}
export interface ContourGaugeElement extends ContourDataElement{value?:S;min?:S;max?:S;heading?:S;thresholds?:S;format?:S;locale?:S;unit?:S;src?:S;brownout?:S;}
export interface ContourGeocoderElement extends ContourElement{placeholder?:S;value?:S;results?:S;src?:S;}
export interface ContourHeaderElement extends ContourElement{brand?:S;"brand-href"?:S;links?:S;}
export interface ContourHeatmapElement extends ContourDataElement{cells?:S;count?:S;columns?:S;legend?:S;headers?:S;"row-headers"?:S;src?:S;}
export interface ContourHexbinElement extends ContourDataElement{label?:S;cells?:S;width?:S;src?:S;}
export interface ContourHoverCardElement extends ContourElement{content?:S;anchor?:S;}
export interface ContourIconElement extends ContourElement{name?:S;size?:S;label?:S;}
export interface ContourIconBadgeElement extends ContourElement{icon?:S;}
export interface ContourInputFullElement extends ContourFormElementBase{type?:S;placeholder?:S;required?:boolean;value?:S;disabled?:boolean;error?:S;help?:S;label?:S;name?:S;}
export interface ContourInputGroupElement extends ContourElement{label?:S;placeholder?:S;clearable?:boolean;submit?:boolean;value?:S;name?:S;required?:boolean;disabled?:boolean;}
export interface ContourInstallFullElement extends ContourElement{command?:S;prompt?:S;copyable?:S;}
export interface ContourInstrumentElement extends ContourDataElement{rows?:S;src?:S;}
export interface ContourIsochroneElement extends ContourDataElement{label?:S;center?:S;rings?:S;src?:S;}
export interface ContourKbdElement extends ContourElement{key?:S;}
export interface ContourKpiElement extends ContourDataElement{value?:S;label?:S;delta?:S;direction?:S;note?:S;variant?:S;unit?:S;format?:S;locale?:S;thresholds?:S;threshold?:S;sparkline?:S;polarity?:S;"delta-tone"?:S;"count-up"?:boolean;}
export interface ContourLandingFeaturesFullElement extends ContourElement{items?:S;src?:S;}
export interface ContourLandingHeroFullElement extends ContourElement{actions?:S;text?:S;preview?:S;}
export interface ContourLayerPanelElement extends ContourElement{label?:S;items?:S;src?:S;}
export interface ContourLayerSwitchElement extends ContourElement{items?:S;src?:S;}
export interface ContourLegendElement extends ContourDataElement{ramp?:S;scale?:S;items?:S;method?:S;norm?:S;selectable?:boolean;selected?:S;collapsible?:boolean;collapsed?:boolean;src?:S;graduated?:boolean;domain?:S;reverse?:boolean;}
export interface ContourLinkElement extends ContourElement{href?:S;label?:S;}
export interface ContourLiveBadgeElement extends ContourElement{label?:S;state?:S;live?:boolean;"wake-lock"?:boolean;unread?:number;}
export interface ContourLoadingElement extends ContourElement{label?:S;}
export interface ContourMapAreaElement extends ContourElement{attribution?:S;"attribution-mark"?:S;scale?:S;controls?:S;"style-name"?:S;fallback?:S;"data-url-state"?:S;attachMap(map:unknown):void;detachMap():void;getCapabilities():ContourMapCapabilities;fitBounds(bounds:unknown,options?:unknown):void;flyTo(options:unknown):void;jumpTo(options:unknown):void;toggleFullscreen():void;getViewport():ContourMapViewport|null;map:unknown;}
export interface ContourMapFooterElement extends ContourElement{brand?:S;dropped?:number;}
export interface ContourMapLegendElement extends ContourElement{items?:S;label?:S;collapsed?:boolean;selectable?:boolean;ramp?:S;breaks?:S;placed?:number;candidate?:number;dropped?:number;}
export interface ContourMapPanelElement extends ContourElement{}
export interface ContourMapPopupElement extends ContourElement{content?:S;image?:S;"image-alt"?:S;"cluster-count"?:number;"cluster-expanded"?:boolean;"cluster-items"?:S;"cluster-selected"?:S;closable?:boolean;}
export interface ContourMapSlotElement extends ContourElement{attribution?:S;scale?:S;chrome?:S;}
export interface ContourMarkElement extends ContourElement{src?:S;icon?:S;label?:S;}
export interface ContourMeasureElement extends ContourDataElement{label?:S;"unit-label"?:S;value?:S;point?:S;line?:S;unit?:S;src?:S;}
export interface ContourMenuElement extends ContourElement{items?:S;src?:S;}
export interface ContourMeterElement extends ContourElement{value?:S;label?:S;variant?:S;min?:S;max?:S;low?:S;high?:S;optimum?:S;src?:S;}
export interface ContourMetricsFullElement extends ContourDataElement{items?:S;src?:S;}
export interface ContourMinimapElement extends ContourElement{label?:S;viewport?:S;src?:S;}
export interface ContourNotificationCenterElement extends ContourElement{count?:S;items?:S;color?:S;}
export interface ContourNumberFieldElement extends ContourFormElementBase{value?:S;min?:S;max?:S;step?:S;label?:S;disabled?:boolean;error?:S;help?:S;}
export interface ContourOfflineElement extends ContourElement{status?:S;label?:S;}
export interface ContourPagerFullElement extends ContourElement{prev?:S;next?:S;}
export interface ContourPaginationElement extends ContourElement{pages?:S;current?:S;src?:S;}
export interface ContourPaletteEditorElement extends ContourElement{colors?:S;}
export interface ContourPanelElement extends ContourElement{subtitle?:S;status?:S;collapsible?:boolean;collapsed?:boolean;flush?:boolean;density?:S;}
export interface ContourPillElement extends ContourElement{label?:S;live?:boolean;variant?:S;}
export interface ContourPivotElement extends ContourDataElement{rows?:S;columns?:S;values?:S;data?:S;label?:S;src?:S;filter?:S;aggregate?:S;}
export interface ContourPopoverElement extends ContourElement{content?:S;}
export interface ContourPressableFullElement extends ContourElement{disabled?:boolean;}
export interface ContourPriceFullElement extends ContourElement{value?:S;format?:S;locale?:S;}
export interface ContourProgressElement extends ContourElement{value?:S;label?:S;min?:S;max?:S;paused?:boolean;pausable?:boolean;}
export interface ContourProvenanceElement extends ContourElement{source?:S;confidence?:S;resolution?:S;coverage?:S;warning?:S;methodology?:S;}
export interface ContourPullToRefreshElement extends ContourElement{threshold?:S;resistance?:S;}
export interface ContourPullquoteElement extends ContourElement{quote?:S;name?:S;}
export interface ContourPurityRingElement extends ContourElement{size?:S;hue?:S;concentration?:S;color?:S;uncertainty?:S;timeStep?:S;timeSteps?:S;}
export interface ContourQueryBuilderElement extends ContourElement{query?:S;fields?:S;draft?:boolean;}
export interface ContourRadioElement extends ContourFormElementBase{label?:S;name?:S;value?:S;required?:boolean;checked?:boolean;disabled?:boolean;error?:S;help?:S;}
export interface ContourRadioListElement extends ContourElement{items?:S;options?:S;name?:S;value?:S;required?:boolean;src?:S;}
export interface ContourRangeElement extends ContourFormElementBase{min?:S;max?:S;value?:S;label?:S;disabled?:boolean;error?:S;help?:S;name?:S;step?:S;}
export interface ContourRatingElement extends ContourFormElementBase{value?:number;max?:number;color?:S;readonly?:boolean;disabled?:boolean;name?:S;}
export interface ContourReadoutElement extends ContourDataElement{rows?:S;format?:S;locale?:S;precision?:S;src?:S;}
export interface ContourRecipeFullElement extends ContourElement{body?:S;canvas?:S;url?:S;tags?:S;head?:S;index?:S;}
export interface ContourReferenceRuleElement extends ContourElement{value?:S;direction?:S;label?:S;band?:S;}
export interface ContourReservedFullElement extends ContourElement{}
export interface ContourResizableElement extends ContourElement{direction?:S;value?:S;}
export interface ContourResizeObserverElement extends ContourElement{debounce?:S;}
export interface ContourResponsiveContentElement extends ContourElement{breakpoint?:S;}
export interface ContourRowActionFullElement extends ContourElement{label?:S;disabled?:boolean;}
export interface ContourSavedViewElement extends ContourElement{name?:S;updated?:S;source?:S;active?:boolean;dirty?:boolean;conflict?:boolean;default?:boolean;}
export interface ContourScaleBarElement extends ContourElement{label?:S;value?:S;distance?:S;resolution?:S;latitude?:S;zoom?:S;src?:S;}
export interface ContourScrollAreaElement extends ContourElement{}
export interface ContourSearchFieldElement extends ContourElement{value?:S;placeholder?:S;label?:S;name?:S;required?:boolean;disabled?:boolean;}
export interface ContourSearchTriggerFullElement extends ContourElement{label?:S;shortcut?:S;}
export interface ContourSectionHeadElement extends ContourElement{desc?:S;}
export interface ContourSegmentedElement extends ContourFormElementBase{options?:S;items?:S;selected?:S;label?:S;value?:S;}
export interface ContourSelectElement extends ContourFormElementBase{options?:S;items?:S;required?:boolean;label?:S;placeholder?:S;disabled?:boolean;error?:S;help?:S;value?:S;name?:S;multiple?:boolean;autocomplete?:S;}
export interface ContourSelectionGroupElement extends ContourElement{selected?:S;mode?:S;}
export interface ContourSheetElement extends ContourElement{body?:S;size?:S;mode?:S;}
export interface ContourShortcutElement extends ContourElement{key?:S;label?:S;}
export interface ContourShortcutListFullElement extends ContourElement{}
export interface ContourShortcutPanelFullElement extends ContourElement{}
export interface ContourShortcutRowFullElement extends ContourElement{desc?:S;key?:S;}
export interface ContourShowcaseFullElement extends ContourElement{text?:S;media?:S;reverse?:S;items?:S;src?:S;}
export interface ContourSideSheetElement extends ContourElement{open?:boolean;side?:S;mode?:S;size?:S;}
export interface ContourSidebarElement extends ContourElement{items?:S;collapsed?:boolean;}
export interface ContourSkeletonElement extends ContourElement{size?:S;variant?:S;lines?:number;shimmer?:boolean;}
export interface ContourSkeletonGroupElement extends ContourElement{count?:number;size?:S;variant?:S;variants?:S;shimmer?:boolean;}
export interface ContourSkipLinkElement extends ContourElement{href?:S;label?:S;}
export interface ContourSmallMultiplesElement extends ContourElement{columns?:number;label?:S;multiples?:S;}
export interface ContourSortableListElement extends ContourElement{items?:S;order?:S;reveal?:S;}
export interface ContourSparklineElement extends ContourDataElement{points?:S;label?:S;src?:S;}
export interface ContourSparklineGlyphElement extends ContourElement{size?:S;points?:S;color?:S;strokeWidth?:S;bgColor?:S;}
export interface ContourSpatialFilterElement extends ContourElement{modes?:S;mode?:S;active?:S;bounds?:S;operator?:S;crs?:S;count?:S;validation?:S;}
export interface ContourSpinnerElement extends ContourElement{size?:S;}
export interface ContourSplitButtonElement extends ContourElement{label?:S;menu?:S;}
export interface ContourSplitViewElement extends ContourElement{direction?:S;value?:S;"left-label"?:S;"right-label"?:S;}
export interface ContourStackedBarElement extends ContourDataElement{segments?:S;values?:S;colors?:S;selected?:S;src?:S;max?:S;}
export interface ContourStatElement extends ContourDataElement{value?:S;label?:S;delta?:S;unit?:S;format?:S;locale?:S;src?:S;}
export interface ContourStatusLightElement extends ContourElement{status?:S;label?:S;}
export interface ContourStepperElement extends ContourElement{steps?:S;current?:S;}
export interface ContourStepsElement extends ContourElement{steps?:S;current?:number;src?:S;}
export interface ContourStreamingChartElement extends ContourDataElement{line?:S;dot?:S;interval?:number;pause?:boolean;src?:S;}
export interface ContourStylePanelElement extends ContourElement{layers?:S;classification?:S;palette?:S;breaks?:S;opacity?:S;pitch?:S;terrain?:boolean;}
export interface ContourStyleSwitcherElement extends ContourElement{items?:S;value?:S;}
export interface ContourSurveyElement extends ContourElement{date?:S;instrument?:S;src?:S;}
export interface ContourSwatchElement extends ContourElement{color?:S;selected?:boolean;label?:S;}
export interface ContourSwitchElement extends ContourFormElementBase{label?:S;required?:boolean;checked?:boolean;disabled?:boolean;error?:S;help?:S;}
export interface ContourTableElement extends ContourDataElement{columns?:S;rows?:S;page?:number;pageSize?:number;}
export interface ContourTabsElement extends ContourElement{tabs?:S;active?:S;autoplay?:number;pause?:boolean;src?:S;orientation?:S;closable?:boolean;}
export interface ContourTagElement extends ContourElement{label?:S;removable?:boolean;variant?:S;live?:boolean;}
export interface ContourTagsInputElement extends ContourFormElementBase{value?:S;placeholder?:S;disabled?:boolean;error?:S;help?:S;required?:boolean;max?:S;}
export interface ContourTestimonialFullElement extends ContourElement{quote?:S;name?:S;}
export interface ContourTextareaElement extends ContourFormElementBase{placeholder?:S;required?:boolean;disabled?:boolean;error?:S;help?:S;value?:S;name?:S;label?:S;}
export interface ContourThemeScopeFullElement extends ContourElement{}
export interface ContourThresholdElement extends ContourDataElement{label?:S;norm?:S;state?:S;value?:S;src?:S;}
export interface ContourTimePickerElement extends ContourFormElementBase{value?:S;label?:S;disabled?:boolean;error?:S;help?:S;}
export interface ContourTimeSeriesElement extends ContourDataElement{values?:S;points?:S;series?:S;src?:S;note?:S;}
export interface ContourTimeSliderElement extends ContourElement{label?:S;value?:S;min?:S;max?:S;distance?:S;resolution?:S;latitude?:S;src?:S;loop?:boolean;speed?:S;speeds?:S;showLoop?:boolean;loopLabel?:S;currentTime?:S;timeFormat?:S;isPlaying?:boolean;playLabel?:S;pauseLabel?:S;timeLabel?:S;speedLabel?:S;}
export interface ContourTimelineElement extends ContourDataElement{items?:S;src?:S;}
export interface ContourToastElement extends ContourElement{message?:S;variant?:S;duration?:number;action?:S;}
export interface ContourTocFullElement extends ContourElement{items?:S;src?:S;}
export interface ContourToolbarElement extends ContourElement{actions?:S;overflow?:number;scope?:S;disabled?:boolean;loading?:boolean;form?:S;name?:S;}
export interface ContourTooltipElement extends ContourElement{text?:S;anchor?:S;delay?:number;trigger?:S;position?:S;placement?:S;}
export interface ContourTourElement extends ContourElement{steps?:S;current?:S;open?:boolean;persist?:boolean;label?:S;}
export interface ContourTreeElement extends ContourElement{items?:S;src?:S;"item-height"?:S;}
export interface ContourTreeGridElement extends ContourElement{items?:S;rows?:S;expanded?:S;loading?:S;error?:S;empty?:S;}
export interface ContourVersionControlElement extends ContourFormElementBase{options?:S;items?:S;value?:S;name?:S;}
export interface ContourVersionBannerFullElement extends ContourElement{message?:S;link?:S;href?:S;dismissible?:boolean;}
export interface ContourVirtualListElement extends ContourElement{items?:S;"item-height"?:S;orientation?:S;sticky?:boolean;capacity?:number;}
export interface ContourWidgetStateElement extends ContourElement{loading?:S;error?:S;empty?:S;retry?:S;src?:S;"analysis-state"?:S;state?:S;}
export type ContourShadowMarkup = Record<string, string>;
export declare function renderShadowDSD(tag: string, attrs?: string, light?: string): string | null;
export declare const SHADOW_MARKUP: ContourShadowMarkup;

declare global { interface HTMLElementTagNameMap {
  "contour-accordion":ContourAccordionElement;
  "contour-activity":ContourActivityElement;
  "contour-activity-feed":ContourActivityFeedElement;
  "contour-advanced":ContourAdvancedElement;
  "contour-affordance":ContourAffordanceElement;
  "contour-affordances":ContourAffordancesElement;
  "contour-alert":ContourAlertElement;
  "contour-analysis-stack":ContourAnalysisStackElement;
  "contour-anchor":ContourAnchorElement;
  "contour-animation-controls":ContourAnimationControlsElement;
  "contour-annotation":ContourAnnotationElement;
  "contour-annotation-list":ContourElement;
  "contour-app":ContourAppElement;
  "contour-app-body":ContourElement;
  "contour-avatar":ContourAvatarElement;
  "contour-avatar-group":ContourAvatarGroupElement;
  "contour-axis":ContourAxisElement;
  "contour-badge":ContourBadgeFullElement;
  "contour-badge-overflow":ContourBadgeOverflowElement;
  "contour-banner":ContourBannerElement;
  "contour-basemap-switcher":ContourBasemapSwitcherElement;
  "contour-bivariate":ContourBivariateElement;
  "contour-bivariate-legend":ContourBivariateLegendElement;
  "contour-box":ContourElement;
  "contour-brand":ContourBrandElement;
  "contour-breadcrumb":ContourBreadcrumbElement;
  "contour-brownout":ContourBrownoutElement;
  "contour-brush":ContourBrushElement;
  "contour-btn":ContourBtnElement;
  "contour-btn-group":ContourBtnGroupElement;
  "contour-calendar":ContourCalendarElement;
  "contour-callout":ContourCalloutElement;
  "contour-card":ContourCardElement;
  "contour-carousel":ContourCarouselElement;
  "contour-catchment":ContourCatchmentElement;
  "contour-category":ContourCategoryElement;
  "contour-changelog":ContourChangelogElement;
  "contour-chart":ContourChartElement;
  "contour-chart-grid":ContourChartGridElement;
  "contour-check":ContourCheckElement;
  "contour-checkbox-group":ContourCheckboxGroupElement;
  "contour-chip":ContourChipFullElement;
  "contour-choropleth-legend":ContourElement;
  "contour-cluster":ContourElement;
  "contour-code":ContourCodeElement;
  "contour-code-tabs":ContourCodeTabsElement;
  "contour-color-picker":ContourColorPickerElement;
  "contour-column-picker":ContourColumnPickerElement;
  "contour-combobox":ContourComboboxElement;
  "contour-command":ContourElement;
  "contour-command-palette":ContourCommandPaletteElement;
  "contour-compare":ContourCompareElement;
  "contour-comparison":ContourComparisonElement;
  "contour-compass":ContourCompassFullElement;
  "contour-container":ContourElement;
  "contour-context-menu":ContourContextMenuElement;
  "contour-contour-plot":ContourContourPlotElement;
  "contour-coordinate":ContourCoordinateElement;
  "contour-cta":ContourCtaElement;
  "contour-dash-freshness":ContourDashFreshnessElement;
  "contour-dash-kpi-row":ContourDashKpiRowElement;
  "contour-dash-shell":ContourDashShellElement;
  "contour-dash-toolbar":ContourDashToolbarElement;
  "contour-dashboard-grid":ContourDashboardGridElement;
  "contour-data-export":ContourDataExportElement;
  "contour-data-grid":ContourDataGridElement;
  "contour-data-quality":ContourDataQualityElement;
  "contour-data-table":ContourDataTableElement;
  "contour-datamark":ContourDatamarkElement;
  "contour-date-picker":ContourDatePickerElement;
  "contour-date-range":ContourDateRangeElement;
  "contour-delta":ContourDeltaElement;
  "contour-density-toggle":ContourDensityToggleElement;
  "contour-destructive-hint":ContourDestructiveHintElement;
  "contour-dialog":ContourDialogElement;
  "contour-diff":ContourDiffElement;
  "contour-disclosure":ContourDisclosureElement;
  "contour-divider":ContourDividerElement;
  "contour-do-dont":ContourDoDontElement;
  "contour-docs-nav":ContourDocsNavElement;
  "contour-docs-shell":ContourDocsShellElement;
  "contour-donut":ContourDonutElement;
  "contour-donut-glyph":ContourDonutGlyphElement;
  "contour-dot":ContourDotElement;
  "contour-drag-handle":ContourElement;
  "contour-draggable":ContourElement;
  "contour-drawer":ContourDrawerElement;
  "contour-drop-indicator":ContourDropIndicatorElement;
  "contour-drop-zone":ContourDropZoneElement;
  "contour-dropdown":ContourDropdownElement;
  "contour-elevation":ContourElevationElement;
  "contour-empty":ContourEmptyElement;
  "contour-error-boundary":ContourErrorBoundaryElement;
  "contour-expandable":ContourExpandableElement;
  "contour-fab":ContourFabElement;
  "contour-faq":ContourFaqElement;
  "contour-feature":ContourFeatureElement;
  "contour-feature-inspector":ContourFeatureInspectorElement;
  "contour-field":ContourFieldElement;
  "contour-field-group":ContourFieldGroupElement;
  "contour-fieldset":ContourFieldsetElement;
  "contour-file-tree":ContourFileTreeElement;
  "contour-file-upload":ContourFileUploadElement;
  "contour-filter-bar":ContourFilterBarElement;
  "contour-filter-pill":ContourFilterPillElement;
  "contour-flag":ContourFlagElement;
  "contour-flow-map":ContourFlowMapElement;
  "contour-footer":ContourFooterElement;
  "contour-form":ContourFormElement;
  "contour-gauge":ContourGaugeElement;
  "contour-geocoder":ContourGeocoderElement;
  "contour-header":ContourHeaderElement;
  "contour-heatmap":ContourHeatmapElement;
  "contour-hexbin":ContourHexbinElement;
  "contour-hover-card":ContourHoverCardElement;
  "contour-icon":ContourIconElement;
  "contour-icon-badge":ContourIconBadgeElement;
  "contour-input":ContourInputFullElement;
  "contour-input-group":ContourInputGroupElement;
  "contour-install":ContourInstallFullElement;
  "contour-instrument":ContourInstrumentElement;
  "contour-isochrone":ContourIsochroneElement;
  "contour-isoline-field":ContourElement;
  "contour-kbd":ContourKbdElement;
  "contour-kpi":ContourKpiElement;
  "contour-landing-features":ContourLandingFeaturesFullElement;
  "contour-landing-hero":ContourLandingHeroFullElement;
  "contour-layer-panel":ContourLayerPanelElement;
  "contour-layer-switch":ContourLayerSwitchElement;
  "contour-legend":ContourLegendElement;
  "contour-link":ContourLinkElement;
  "contour-linkish":ContourElement;
  "contour-live-badge":ContourLiveBadgeElement;
  "contour-loading":ContourLoadingElement;
  "contour-logos":ContourElement;
  "contour-map-area":ContourMapAreaElement;
  "contour-map-footer":ContourMapFooterElement;
  "contour-map-legend":ContourMapLegendElement;
  "contour-map-panel":ContourMapPanelElement;
  "contour-map-popup":ContourMapPopupElement;
  "contour-map-slot":ContourMapSlotElement;
  "contour-mark":ContourMarkElement;
  "contour-measure":ContourMeasureElement;
  "contour-menu":ContourMenuElement;
  "contour-meter":ContourMeterElement;
  "contour-metrics":ContourMetricsFullElement;
  "contour-minimap":ContourMinimapElement;
  "contour-notification-center":ContourNotificationCenterElement;
  "contour-number-field":ContourNumberFieldElement;
  "contour-offline":ContourOfflineElement;
  "contour-pager":ContourPagerFullElement;
  "contour-pagination":ContourPaginationElement;
  "contour-palette-editor":ContourPaletteEditorElement;
  "contour-panel":ContourPanelElement;
  "contour-pill":ContourPillElement;
  "contour-pivot":ContourPivotElement;
  "contour-plate":ContourElement;
  "contour-popover":ContourPopoverElement;
  "contour-pressable":ContourPressableFullElement;
  "contour-price":ContourPriceFullElement;
  "contour-pricing":ContourElement;
  "contour-progress":ContourProgressElement;
  "contour-prose":ContourElement;
  "contour-provenance":ContourProvenanceElement;
  "contour-pull-to-refresh":ContourPullToRefreshElement;
  "contour-pullquote":ContourPullquoteElement;
  "contour-purity-ring":ContourPurityRingElement;
  "contour-query-builder":ContourQueryBuilderElement;
  "contour-radio":ContourRadioElement;
  "contour-radio-list":ContourRadioListElement;
  "contour-range":ContourRangeElement;
  "contour-range-scale":ContourElement;
  "contour-rating":ContourRatingElement;
  "contour-readout":ContourReadoutElement;
  "contour-recipe":ContourRecipeFullElement;
  "contour-reference-rule":ContourReferenceRuleElement;
  "contour-reserved":ContourReservedFullElement;
  "contour-resizable":ContourResizableElement;
  "contour-resize-handle":ContourElement;
  "contour-resize-observer":ContourResizeObserverElement;
  "contour-responsive-content":ContourResponsiveContentElement;
  "contour-route-panel":ContourElement;
  "contour-row":ContourElement;
  "contour-row-action":ContourRowActionFullElement;
  "contour-saved-view":ContourSavedViewElement;
  "contour-scale-bar":ContourScaleBarElement;
  "contour-scheme-toggle":ContourElement;
  "contour-scrim":ContourElement;
  "contour-scroll-area":ContourScrollAreaElement;
  "contour-search-field":ContourSearchFieldElement;
  "contour-search-trigger":ContourSearchTriggerFullElement;
  "contour-section-head":ContourSectionHeadElement;
  "contour-segmented":ContourSegmentedElement;
  "contour-select":ContourSelectElement;
  "contour-selection-group":ContourSelectionGroupElement;
  "contour-sheet":ContourSheetElement;
  "contour-shortcut":ContourShortcutElement;
  "contour-shortcut-list":ContourShortcutListFullElement;
  "contour-shortcut-overlay":ContourElement;
  "contour-shortcut-panel":ContourShortcutPanelFullElement;
  "contour-shortcut-row":ContourShortcutRowFullElement;
  "contour-showcase":ContourShowcaseFullElement;
  "contour-side-sheet":ContourSideSheetElement;
  "contour-sidebar":ContourSidebarElement;
  "contour-skeleton":ContourSkeletonElement;
  "contour-skeleton-group":ContourSkeletonGroupElement;
  "contour-skip-link":ContourSkipLinkElement;
  "contour-small-multiples":ContourSmallMultiplesElement;
  "contour-sortable-list":ContourSortableListElement;
  "contour-sparkline":ContourSparklineElement;
  "contour-sparkline-glyph":ContourSparklineGlyphElement;
  "contour-spatial-filter":ContourSpatialFilterElement;
  "contour-spinner":ContourSpinnerElement;
  "contour-split-button":ContourSplitButtonElement;
  "contour-split-map":ContourElement;
  "contour-split-view":ContourSplitViewElement;
  "contour-stack":ContourElement;
  "contour-stacked-bar":ContourStackedBarElement;
  "contour-stat":ContourStatElement;
  "contour-status-light":ContourStatusLightElement;
  "contour-stepper":ContourStepperElement;
  "contour-steps":ContourStepsElement;
  "contour-streaming-chart":ContourStreamingChartElement;
  "contour-style-panel":ContourStylePanelElement;
  "contour-style-switcher":ContourStyleSwitcherElement;
  "contour-survey":ContourSurveyElement;
  "contour-swatch":ContourSwatchElement;
  "contour-switch":ContourSwitchElement;
  "contour-sync-maps":ContourElement;
  "contour-table":ContourTableElement;
  "contour-table-wrap":ContourElement;
  "contour-tabs":ContourTabsElement;
  "contour-tag":ContourTagElement;
  "contour-tags-input":ContourTagsInputElement;
  "contour-temporal-deck":ContourElement;
  "contour-testimonial":ContourTestimonialFullElement;
  "contour-textarea":ContourTextareaElement;
  "contour-theme-scope":ContourThemeScopeFullElement;
  "contour-threshold":ContourThresholdElement;
  "contour-time-picker":ContourTimePickerElement;
  "contour-time-range":ContourElement;
  "contour-time-series":ContourTimeSeriesElement;
  "contour-time-slider":ContourTimeSliderElement;
  "contour-timeline":ContourTimelineElement;
  "contour-toast":ContourToastElement;
  "contour-toast-host":ContourElement;
  "contour-toc":ContourTocFullElement;
  "contour-toolbar":ContourToolbarElement;
  "contour-tooltip":ContourTooltipElement;
  "contour-tour":ContourTourElement;
  "contour-tree":ContourTreeElement;
  "contour-tree-grid":ContourTreeGridElement;
  "contour-version":ContourVersionControlElement;
  "contour-version-banner":ContourVersionBannerFullElement;
  "contour-virtual-list":ContourVirtualListElement;
  "contour-widget-state":ContourWidgetStateElement;
  "contour-shadow-accordion":ContourElement;
  "contour-shadow-activity":ContourElement;
  "contour-shadow-advanced":ContourElement;
  "contour-shadow-affordance":ContourElement;
  "contour-shadow-affordances":ContourElement;
  "contour-shadow-alert":ContourElement;
  "contour-shadow-anchor":ContourElement;
  "contour-shadow-app":ContourElement;
  "contour-shadow-app-body":ContourElement;
  "contour-shadow-avatar":ContourElement;
  "contour-shadow-axis":ContourElement;
  "contour-shadow-badge":ContourElement;
  "contour-shadow-bivariate":ContourElement;
  "contour-shadow-bivariate-legend":ContourElement;
  "contour-shadow-box":ContourElement;
  "contour-shadow-brand":ContourElement;
  "contour-shadow-breadcrumb":ContourElement;
  "contour-shadow-brownout":ContourElement;
  "contour-shadow-brush":ContourElement;
  "contour-shadow-btn":ContourElement;
  "contour-shadow-btn-group":ContourElement;
  "contour-shadow-callout":ContourElement;
  "contour-shadow-card":ContourElement;
  "contour-shadow-catchment":ContourElement;
  "contour-shadow-category":ContourElement;
  "contour-shadow-chart":ContourElement;
  "contour-shadow-chart-grid":ContourElement;
  "contour-shadow-check":ContourElement;
  "contour-shadow-chip":ContourElement;
  "contour-shadow-cluster":ContourElement;
  "contour-shadow-code":ContourElement;
  "contour-shadow-code-tabs":ContourElement;
  "contour-shadow-combobox":ContourElement;
  "contour-shadow-command":ContourElement;
  "contour-shadow-compare":ContourElement;
  "contour-shadow-comparison":ContourElement;
  "contour-shadow-compass":ContourElement;
  "contour-shadow-container":ContourElement;
  "contour-shadow-contour-plot":ContourElement;
  "contour-shadow-coordinate":ContourElement;
  "contour-shadow-cta":ContourElement;
  "contour-shadow-dash-freshness":ContourElement;
  "contour-shadow-dash-kpi-row":ContourElement;
  "contour-shadow-dash-shell":ContourElement;
  "contour-shadow-dash-toolbar":ContourElement;
  "contour-shadow-datamark":ContourElement;
  "contour-shadow-delta":ContourElement;
  "contour-shadow-destructive-hint":ContourElement;
  "contour-shadow-dialog":ContourElement;
  "contour-shadow-diff":ContourElement;
  "contour-shadow-disclosure":ContourElement;
  "contour-shadow-do-dont":ContourElement;
  "contour-shadow-docs-nav":ContourElement;
  "contour-shadow-docs-shell":ContourElement;
  "contour-shadow-donut":ContourElement;
  "contour-shadow-dot":ContourElement;
  "contour-shadow-drag-handle":ContourElement;
  "contour-shadow-draggable":ContourElement;
  "contour-shadow-drawer":ContourElement;
  "contour-shadow-drop-indicator":ContourElement;
  "contour-shadow-drop-zone":ContourElement;
  "contour-shadow-elevation":ContourElement;
  "contour-shadow-empty":ContourElement;
  "contour-shadow-expandable":ContourElement;
  "contour-shadow-faq":ContourElement;
  "contour-shadow-feature":ContourElement;
  "contour-shadow-field":ContourElement;
  "contour-shadow-filter-bar":ContourElement;
  "contour-shadow-filter-pill":ContourElement;
  "contour-shadow-flag":ContourElement;
  "contour-shadow-flow-map":ContourElement;
  "contour-shadow-footer":ContourElement;
  "contour-shadow-gauge":ContourElement;
  "contour-shadow-header":ContourElement;
  "contour-shadow-heatmap":ContourElement;
  "contour-shadow-hexbin":ContourElement;
  "contour-shadow-icon-badge":ContourElement;
  "contour-shadow-input-group":ContourElement;
  "contour-shadow-install":ContourElement;
  "contour-shadow-instrument":ContourElement;
  "contour-shadow-isochrone":ContourElement;
  "contour-shadow-kbd":ContourElement;
  "contour-shadow-kpi":ContourElement;
  "contour-shadow-landing-features":ContourElement;
  "contour-shadow-landing-hero":ContourElement;
  "contour-shadow-layer-panel":ContourElement;
  "contour-shadow-layer-switch":ContourElement;
  "contour-shadow-legend":ContourElement;
  "contour-shadow-link":ContourElement;
  "contour-shadow-linkish":ContourElement;
  "contour-shadow-live-badge":ContourElement;
  "contour-shadow-loading":ContourElement;
  "contour-shadow-logos":ContourElement;
  "contour-shadow-map-area":ContourElement;
  "contour-shadow-map-footer":ContourElement;
  "contour-shadow-map-panel":ContourElement;
  "contour-shadow-map-slot":ContourElement;
  "contour-shadow-mark":ContourElement;
  "contour-shadow-measure":ContourElement;
  "contour-shadow-menu":ContourElement;
  "contour-shadow-meter":ContourElement;
  "contour-shadow-metrics":ContourElement;
  "contour-shadow-minimap":ContourElement;
  "contour-shadow-pager":ContourElement;
  "contour-shadow-pagination":ContourElement;
  "contour-shadow-panel":ContourElement;
  "contour-shadow-pill":ContourElement;
  "contour-shadow-plate":ContourElement;
  "contour-shadow-pressable":ContourElement;
  "contour-shadow-price":ContourElement;
  "contour-shadow-pricing":ContourElement;
  "contour-shadow-progress":ContourElement;
  "contour-shadow-prose":ContourElement;
  "contour-shadow-pullquote":ContourElement;
  "contour-shadow-radio":ContourElement;
  "contour-shadow-radio-list":ContourElement;
  "contour-shadow-range":ContourElement;
  "contour-shadow-range-scale":ContourElement;
  "contour-shadow-readout":ContourElement;
  "contour-shadow-recipe":ContourElement;
  "contour-shadow-reserved":ContourElement;
  "contour-shadow-resizable":ContourElement;
  "contour-shadow-resize-handle":ContourElement;
  "contour-shadow-row":ContourElement;
  "contour-shadow-row-action":ContourElement;
  "contour-shadow-scale-bar":ContourElement;
  "contour-shadow-scrim":ContourElement;
  "contour-shadow-scroll-area":ContourElement;
  "contour-shadow-search-trigger":ContourElement;
  "contour-shadow-section-head":ContourElement;
  "contour-shadow-segmented":ContourElement;
  "contour-shadow-sheet":ContourElement;
  "contour-shadow-shortcut-list":ContourElement;
  "contour-shadow-shortcut-overlay":ContourElement;
  "contour-shadow-shortcut-panel":ContourElement;
  "contour-shadow-shortcut-row":ContourElement;
  "contour-shadow-showcase":ContourElement;
  "contour-shadow-sidebar":ContourElement;
  "contour-shadow-skeleton":ContourElement;
  "contour-shadow-sparkline":ContourElement;
  "contour-shadow-spinner":ContourElement;
  "contour-shadow-stack":ContourElement;
  "contour-shadow-stacked-bar":ContourElement;
  "contour-shadow-stat":ContourElement;
  "contour-shadow-steps":ContourElement;
  "contour-shadow-streaming-chart":ContourElement;
  "contour-shadow-survey":ContourElement;
  "contour-shadow-switch":ContourElement;
  "contour-shadow-table-wrap":ContourElement;
  "contour-shadow-tabs":ContourElement;
  "contour-shadow-tag":ContourElement;
  "contour-shadow-testimonial":ContourElement;
  "contour-shadow-theme-scope":ContourElement;
  "contour-shadow-threshold":ContourElement;
  "contour-shadow-time-range":ContourElement;
  "contour-shadow-time-slider":ContourElement;
  "contour-shadow-timeline":ContourElement;
  "contour-shadow-toast":ContourElement;
  "contour-shadow-toast-host":ContourElement;
  "contour-shadow-toc":ContourElement;
  "contour-shadow-toolbar":ContourElement;
  "contour-shadow-tooltip":ContourElement;
  "contour-shadow-tree":ContourElement;
  "contour-shadow-version":ContourElement;
  "contour-shadow-version-banner":ContourElement;
  "contour-shadow-widget-state":ContourElement;
  }
interface Window { Contour: ContourAPI; ContourShadowTemplates: ContourShadowMarkup; ContourShadowParts: Record<string, string[]>; ContourEvents: Record<string, { payload: string[]; composed: boolean }>; } }

export type ContourEventName = "contour:activate" | "contour:add" | "contour:annotation-action" | "contour:activity-clear" | "contour:activity-filter" | "contour:activity-select" | "contour:rendered" | "contour:cap" | "contour:action" | "contour:break-change" | "contour:style-resolved" | "contour:advanced-toggle" | "contour:affordance-activate" | "contour:aggregate" | "contour:bearing" | "contour:bin-hover" | "contour:btn-group-change" | "contour:brush-start" | "contour:brush-end" | "contour:brush" | "contour:change" | "contour:state-change" | "contour:collapse" | "contour:cluster-toggle" | "contour:cluster-select" | "contour:clear" | "contour:clear-all" | "contour:close" | "contour:copy" | "contour:default" | "contour:duplicate" | "contour:apply" | "contour:dash-action" | "contour:dash-state-restore" | "contour:diff-activate" | "contour:dismiss" | "contour:toast-action" | "contour:draw-start" | "contour:drag" | "contour:do-dont-activate" | "contour:docs-nav-select" | "contour:dragend" | "contour:dragstart" | "contour:drop" | "contour:elevation-select" | "contour:elevation-marker" | "contour:empty-action" | "contour:filter" | "contour:filter-change" | "contour:error" | "contour:export" | "contour:refresh" | "contour:hide" | "contour:hover" | "contour:input" | "contour:invalid" | "contour:inspect-action" | "contour:layer-opacity" | "contour:layer-rename" | "contour:layer-duplicate" | "contour:layer-zoom" | "contour:zoom" | "contour:layer-projection" | "contour:layer-remove" | "contour:layer-reorder" | "contour:layer-time" | "contour:layer-toggle" | "contour:layer-visibility" | "contour:legend-toggle" | "contour:leave" | "contour:load" | "contour:map-control" | "contour:map-fullscreen" | "contour:map-style" | "contour:map-attach" | "contour:map-ready" | "contour:map-snap" | "contour:map-detach" | "contour:map-popup-reposition" | "contour:map-viewport" | "contour:mode-change" | "contour:scope-change" | "contour:move" | "contour:open" | "contour:page" | "contour:ready" | "contour:read" | "contour:remove" | "contour:rename" | "contour:share" | "contour:reorder" | "contour:row-action" | "contour:range-change" | "contour:resize" | "contour:route-select" | "contour:retry" | "contour:chart-zoom" | "contour:brownout" | "contour:offline" | "contour:online" | "contour:parse-error" | "contour:loop-change" | "contour:pause" | "contour:play" | "contour:seek" | "contour:select" | "contour:selection" | "contour:search" | "contour:spatial-filter" | "contour:split-change" | "contour:speed-change" | "contour:showcase-activate" | "contour:step-activate" | "contour:step-select" | "contour:step-change" | "contour:show" | "contour:sort" | "contour:column-toggle" | "contour:submit" | "contour:stream-state" | "contour:tab-change" | "contour:theme-change" | "contour:tick" | "contour:time-change" | "contour:time-range-change" | "contour:toggle" | "contour:view-enter" | "contour:view-leave";
export interface ContourEventMap {
  "contour:activate": { files: unknown; label: unknown; row: unknown; value: unknown };
  "contour:add": { value: unknown };
  "contour:annotation-action": { action: unknown; kind: unknown; label: unknown };
  "contour:activity-clear": Record<string, unknown>;
  "contour:activity-filter": { unread: unknown };
  "contour:activity-select": { index: unknown; text: unknown };
  "contour:rendered": { renderCount: unknown };
  "contour:cap": { series: unknown; total: unknown; shown: unknown };
  "contour:action": { label: unknown };
  "contour:break-change": { layer: unknown; value: unknown; breaks: unknown; index: unknown; method: unknown };
  "contour:style-resolved": { applied: unknown; classification: unknown; colors: unknown; items: unknown; layer: unknown; n: unknown; palette: unknown; property: unknown; value: unknown };
  "contour:advanced-toggle": { title: unknown };
  "contour:affordance-activate": { name: unknown };
  "contour:aggregate": { aggregate: unknown };
  "contour:bearing": { direction: unknown; degrees: unknown };
  "contour:bin-hover": { index: unknown; series: unknown; value: unknown; bin: unknown };
  "contour:btn-group-change": { index: unknown; label: unknown };
  "contour:brush-start": { end: unknown; range: unknown; start: unknown; value: unknown };
  "contour:brush-end": { end: unknown; range: unknown; start: unknown; value: unknown };
  "contour:brush": { end: unknown; range: unknown; start: unknown; value: unknown };
  "contour:change": { checked: unknown; color: unknown; direction: unknown; draft: unknown; end: unknown; files: unknown; high: unknown; index: unknown; low: unknown; month: unknown; name: unknown; paused: unknown; query: unknown; speed: unknown; start: unknown; unit: unknown; value: unknown; values: unknown; year: unknown };
  "contour:state-change": { state: unknown; src: unknown };
  "contour:collapse": { collapsed: unknown };
  "contour:cluster-toggle": { count: unknown; expanded: unknown };
  "contour:cluster-select": { id: unknown; index: unknown; label: unknown };
  "contour:clear": Record<string, unknown>;
  "contour:clear-all": Record<string, unknown>;
  "contour:close": { count: unknown; index: unknown; label: unknown; message: unknown; open: unknown; value: unknown };
  "contour:copy": { text: unknown };
  "contour:default": { default: unknown; name: unknown };
  "contour:duplicate": { name: unknown };
  "contour:apply": { name: unknown };
  "contour:dash-action": { label: unknown };
  "contour:dash-state-restore": { filters: unknown; widgets: unknown };
  "contour:diff-activate": { kind: unknown; text: unknown };
  "contour:dismiss": { label: unknown };
  "contour:toast-action": { action: unknown };
  "contour:draw-start": { mode: unknown };
  "contour:drag": { delta: unknown; key: unknown; value: unknown };
  "contour:do-dont-activate": { kind: unknown; text: unknown };
  "contour:docs-nav-select": { label: unknown; href: unknown };
  "contour:dragend": { value: unknown };
  "contour:dragstart": { value: unknown };
  "contour:drop": { value: unknown; label: unknown };
  "contour:elevation-select": { index: unknown; distance: unknown; elevation: unknown; series: unknown; unit: unknown; lat: unknown; lng: unknown };
  "contour:elevation-marker": { lat: unknown; lng: unknown };
  "contour:empty-action": { state: unknown };
  "contour:filter": { query: unknown };
  "contour:filter-change": { source: unknown; filter: unknown };
  "contour:error": { src: unknown; message: unknown; name: unknown; status: unknown };
  "contour:export": { format: unknown; scope: unknown; count: unknown; total: unknown; filename: unknown; crs: unknown; provenance: unknown };
  "contour:refresh": Record<string, unknown>;
  "contour:hide": Record<string, unknown>;
  "contour:hover": { row: unknown };
  "contour:input": { name: unknown; value: unknown; checked: unknown };
  "contour:invalid": { field: unknown; input: unknown; message: unknown };
  "contour:inspect-action": { label: unknown; value: unknown };
  "contour:layer-opacity": { layerId: unknown; name: unknown; opacity: unknown };
  "contour:layer-rename": { layerId: unknown; name: unknown; newName: unknown };
  "contour:layer-duplicate": { layerId: unknown; name: unknown };
  "contour:layer-zoom": { layerId: unknown; name: unknown };
  "contour:zoom": { data: unknown; index: unknown; row: unknown };
  "contour:layer-projection": { layerId: unknown; name: unknown; projection: unknown };
  "contour:layer-remove": { layerId: unknown; name: unknown };
  "contour:layer-reorder": { layerIds: unknown };
  "contour:layer-time": { key: unknown; inRange: unknown };
  "contour:layer-toggle": { layerId: unknown; name: unknown; visible: unknown };
  "contour:layer-visibility": { layerId: unknown; name: unknown; visible: unknown };
  "contour:legend-toggle": { index: unknown; key: unknown; label: unknown; pressed: unknown };
  "contour:leave": Record<string, unknown>;
  "contour:load": { src: unknown; count: unknown };
  "contour:map-control": { control: unknown; value: unknown };
  "contour:map-fullscreen": { fullscreen: unknown };
  "contour:map-style": { style: unknown; name: unknown };
  "contour:map-attach": { capabilities: unknown };
  "contour:map-ready": Record<string, unknown>;
  "contour:map-snap": { snap: unknown };
  "contour:map-detach": Record<string, unknown>;
  "contour:map-popup-reposition": { anchor: unknown; flippedX: unknown; flippedY: unknown; left: unknown; top: unknown };
  "contour:map-viewport": { crossesAntimeridian: unknown; west: unknown; south: unknown; east: unknown; north: unknown; zoom: unknown; center: unknown };
  "contour:mode-change": { mode: unknown };
  "contour:scope-change": { scope: unknown };
  "contour:move": { direction: unknown; from: unknown; to: unknown; dx: unknown; dy: unknown };
  "contour:open": Record<string, unknown>;
  "contour:page": { page: unknown };
  "contour:ready": { version: unknown; count: unknown };
  "contour:read": { label: unknown };
  "contour:remove": { key: unknown; label: unknown; name: unknown; value: unknown };
  "contour:rename": { name: unknown };
  "contour:share": { name: unknown };
  "contour:reorder": { from: unknown; to: unknown };
  "contour:row-action": { index: unknown; item: unknown; label: unknown };
  "contour:range-change": { value: unknown };
  "contour:resize": { column: unknown; delta: unknown; height: unknown; value: unknown; width: unknown };
  "contour:route-select": { index: unknown; mode: unknown; label: unknown };
  "contour:retry": { src: unknown };
  "contour:chart-zoom": { zoom: unknown; panX: unknown; panY: unknown };
  "contour:brownout": { level: unknown; reason: unknown; shed: unknown; recovery: unknown };
  "contour:offline": { reason: unknown };
  "contour:online": Record<string, unknown>;
  "contour:parse-error": { src: unknown; reason: unknown; partial: unknown };
  "contour:loop-change": { loop: unknown };
  "contour:pause": Record<string, unknown>;
  "contour:play": Record<string, unknown>;
  "contour:seek": { progress: unknown; value: unknown };
  "contour:select": { area: unknown; col: unknown; expanded: unknown; href: unknown; index: unknown; key: unknown; label: unknown; labels: unknown; level: unknown; path: unknown; range: unknown; result: unknown; row: unknown; rows: unknown; series: unknown; value: unknown };
  "contour:selection": { mode: unknown; value: unknown };
  "contour:search": { query: unknown };
  "contour:spatial-filter": { action: unknown; count: unknown; crs: unknown; mode: unknown; operator: unknown; validation: unknown };
  "contour:split-change": { value: unknown; width: unknown; height: unknown };
  "contour:speed-change": { speed: unknown };
  "contour:showcase-activate": { title: unknown };
  "contour:step-activate": { index: unknown; title: unknown };
  "contour:step-select": { index: unknown; label: unknown; href: unknown };
  "contour:step-change": { direction: unknown; index: unknown; title: unknown };
  "contour:show": Record<string, unknown>;
  "contour:sort": { column: unknown; direction: unknown };
  "contour:column-toggle": { column: unknown; visible: unknown };
  "contour:submit": { submitting: unknown };
  "contour:stream-state": { running: unknown };
  "contour:tab-change": { index: unknown; label: unknown };
  "contour:theme-change": { source: unknown; theme: unknown; value: unknown };
  "contour:tick": { frame: unknown; interval: unknown; timestamp: unknown };
  "contour:time-change": { progress: unknown; value: unknown };
  "contour:time-range-change": { end: unknown; preset: unknown; start: unknown; timezone: unknown; value: unknown };
  "contour:toggle": { collapsed: unknown; expanded: unknown; label: unknown; open: unknown; path: unknown; playing: unknown };
  "contour:view-enter": Record<string, unknown>;
  "contour:view-leave": Record<string, unknown>;
}