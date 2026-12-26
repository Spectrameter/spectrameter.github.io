// The page of the app talks to its native side. Here that side is the site around this frame.
window.nativeInspector=true;
window.webkit={messageHandlers:{scope:{postMessage:m=>parent.heard?.(window,m)}}};
