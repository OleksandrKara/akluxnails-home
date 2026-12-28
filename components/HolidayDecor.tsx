// A little New Year mood: a string of lights along the top edge and slow snowflakes, every third one a crystal. Static markup that stays hidden until the
// tiny script in <head> (see HOLIDAY_HEAD_SCRIPT) marks the page with data-holiday, which it only does from Dec 15 to Jan 6 (Los Angeles
// time). After that the markup is still in the HTML but display:none, so nothing shows and nothing is drawn. Decoration only: it
// never takes a click, sits under dialogs, and is off for people who prefer less motion.
const FLAKES = 18;

export default function HolidayDecor() {
  return (
    <div className="hd-decor" aria-hidden="true">
      <div className="hd-lights hd-lights-a" />
      <div className="hd-lights hd-lights-b" />
      {Array.from({ length: FLAKES }, (_, i) => (
        <span
          key={i}
          className={i % 3 === 0 ? "hd-flake hd-crystal" : "hd-flake"}
          style={{
            left: `${(i * 37 + 11) % 100}%`,
            width: `${i % 3 === 0 ? 14 + (i % 4) * 3 : 3 + (i % 4) * 2}px`,
            height: `${i % 3 === 0 ? 14 + (i % 4) * 3 : 3 + (i % 4) * 2}px`,
            animationDuration: `${12 + (i % 7) * 2.4}s`,
            animationDelay: `-${(i * 1.9) % 17}s`,
            ["--dx" as string]: `${((i % 5) - 2) * 16}px`,
          }}
        />
      ))}
    </div>
  );
}

/** Runs before the first paint. Marks <html> during the holiday window (and, for the price note, until the end of Dec 31). */
export const HOLIDAY_HEAD_SCRIPT = `(function(){try{var o={};new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(new Date()).forEach(function(p){o[p.type]=+p.value});var y=o.year,m=o.month,d=o.day,e=document.documentElement;if((y===2026&&m===12&&d>=15)||(y===2027&&m===1&&d<=6))e.setAttribute('data-holiday','1');if(y===2026&&m===12)e.setAttribute('data-priceup','1')}catch(x){}})();`;
