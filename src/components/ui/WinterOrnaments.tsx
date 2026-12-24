import s from "@/components/site/site.module.css";
/** Source hero nodes 34–44: three suspended vector/CSS objects, each pivoted at its thread. */
export function WinterOrnaments(){
 return <div className={s.winterOrnaments} aria-hidden="true" data-component="winter-ornaments">
  <span className={s.winterOne}><i/><b><svg viewBox="0 0 40 37" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M16.3133 32.6437L14.0533 28.1037L9.06333 29.0137M16.3133 3.62372L14.0533 8.16372L9.06333 7.25372M23.5733 32.6437L25.8333 28.1037L30.8233 29.0137M23.5733 3.62372L25.8333 8.16372L30.8233 7.25372M29.0133 34.4537L23.5733 23.5737H16.3133M29.0133 1.81372L23.5733 12.6937L26.2933 18.1337M1.81333 18.1337H13.5933L16.3133 12.6937M34.4533 14.5037L31.7333 18.1337L34.4533 21.7637M38.0733 18.1337H26.2933L23.5733 23.5737M5.43333 14.5037L8.15333 18.1337L5.43333 21.7637M10.8733 34.4537L16.3133 23.5737L13.5933 18.1337M10.8733 1.81372L16.3133 12.6937H23.5733"/></svg></b></span>
  <span className={s.winterTwo}><i/><b/></span>
  <span className={s.winterThree}><i/><b/></span>
 </div>;
}
