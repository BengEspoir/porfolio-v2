import Image from "next/image";
import {CountUp} from "@/components/motion/CountUp";
import s from "./source-components.module.css";
export type Metric={value:number;suffix?:string;label:string};

export function MetricGroup({metrics}:{metrics:readonly Metric[]}){
 return <div className={s.metricGroup} data-component="metrics">
  {metrics.map(m=><div key={m.label} className={s.metric} data-be-reveal>
   <span className={s.laurel} aria-hidden="true"><Image src="/media/laurel-left.svg" alt="" fill unoptimized/></span>
   <div className={s.metricContent}><strong><CountUp value={m.value} suffix={m.suffix}/></strong><span>{m.label}</span></div>
   <span className={s.laurel} aria-hidden="true"><Image src="/media/laurel-right.svg" alt="" fill unoptimized/></span>
  </div>)}
 </div>;
}
