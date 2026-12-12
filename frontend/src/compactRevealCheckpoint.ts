const key="cleanmind.compact-reveal.v1";

export function reloadRevealToken(deck:string):string|null{
  try {
    // An ordinary visit deliberately starts at the opening, even in a tab that
    // previously held the deck. Only same-tab browser reload uses the cursor.
    const navigation=performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming|undefined;
    if(navigation?.type!=="reload")return null;
    const raw=sessionStorage.getItem(key);
    if(!raw||raw.length>1024)return null;
    const value:unknown=JSON.parse(raw);
    if(!value||typeof value!=="object"||!("deck" in value)||value.deck!==deck||
      !("cursor" in value)||typeof value.cursor!=="string")return null;
    return value.cursor;
  }catch{ return null; }
}

export function rememberRevealToken(deck:string,cursor:string):void{
  try{sessionStorage.setItem(key,JSON.stringify({deck,cursor}));}catch{
    // A browser with restricted storage can still run the full deck normally.
  }
}
