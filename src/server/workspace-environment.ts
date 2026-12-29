import {readStoreConfig} from "./submission-store";
export type WorkspaceEnvironment="preview"|"production";
const projectUrl="https://xayoyhsvnqozorelxzia.supabase.co";
export function contentEnvironment():WorkspaceEnvironment|null{
 const env=process.env.VERCEL_ENV;return env==="preview"||env==="production"?env:null;
}
export function workspaceEnvironment():WorkspaceEnvironment|null{
 const env=contentEnvironment();return env==="production"&&process.env.PORTFOLIO_OWNER_PRODUCTION_ENABLED!=="true"?null:env;
}
export function workspaceStore(env:WorkspaceEnvironment|null){
 if(!env)return null;
 const store=readStoreConfig(process.env);
 if(!store||store.url!==projectUrl)return null;
 return {...store,environment:env};
}
export function publishedStore(){
 const env=contentEnvironment();if(!env)return null;
 const store=workspaceStore(env);
 if(!store)throw new Error("Published content storage unavailable");
 return store;
}
export const ownerRpcPrefix=(env:WorkspaceEnvironment)=>env==="production"?"portfolio_live_owner_":"portfolio_owner_";
export const analyticsRpc=(env:WorkspaceEnvironment)=>env==="production"?"portfolio_live_analytics_record":"portfolio_analytics_record";
export const workspaceMediaBucket=(env:WorkspaceEnvironment)=>env==="production"?"portfolio-live-media":"portfolio-draft-media";
export function collectionEnvironment(host:string|null):WorkspaceEnvironment|null{
 const env=workspaceEnvironment();
 return env==="production"&&host!=="bengespoir.vercel.app"?null:env;
}
