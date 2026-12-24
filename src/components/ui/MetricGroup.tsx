import {Laurel} from "./Laurel";
import {CountUp} from "@/components/motion/CountUp";
import s from "./source-components.module.css";
export type Metric={value:number;suffix?:string;label:string};

export function MetricGroup({metrics}:{metrics:readonly Metric[]}){
 return <div className={s.metricGroup} data-component="metrics">
  {metrics.map(m=><div key={m.label} className={s.metric} data-be-reveal data-component="metric">
   <span className={s.laurel} aria-hidden="true"><Laurel side="left"/></span>
   <div className={s.metricContent}><strong><CountUp value={m.value} suffix={m.suffix}/></strong><span>{m.label}</span></div>
   <span className={s.laurel} aria-hidden="true"><Laurel side="right"/></span>
  </div>)}
 </div>;
}
