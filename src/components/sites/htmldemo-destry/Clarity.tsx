import Script from "next/script";

const PROJECT = "10244heg68a";

/** Microsoft Clarity: heatmaps and recordings of visits, at clarity.microsoft.com. Not while developing, so our own visits stay out. */
export function Clarity() {
  if (process.env.NODE_ENV !== "production") return null;
  return (
    // Not "clarity": browsers make an element with that id window.clarity, which the script then takes for itself.
    <Script id="clarity-loader">
      {`(function(c,l,a,r,i,t,y){
        c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
        t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
        y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
      })(window, document, "clarity", "script", "${PROJECT}");`}
    </Script>
  );
}
