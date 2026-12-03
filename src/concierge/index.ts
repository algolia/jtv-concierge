/* Public API for direct React integration. The host must also import
 * `instantsearch.css/components/chat.css`; the panel's own styles load with it. */
export { Concierge, type ConciergeHandle, type ConciergeProps } from './Concierge';
export { JtvChat, resolveConfig, type ConciergeConfig, type JtvChatProps } from './chat/JtvChat';
export { ProductCard, type JtvHit, type JtvRecord } from './chat/ProductCard';
export { pageContext } from './pageContext';
export type { PanelSize } from './panelState';
