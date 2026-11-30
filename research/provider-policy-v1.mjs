// Offline policy planner. A plan is not authorization or a fetch instruction.
const LANES=new Set(["academic","education","science","history","law","current-events","general"]);
const ID=/^[a-z0-9][a-z0-9.-]{0,63}$/;
const token=(v)=>typeof v==="string"&&ID.test(v);
export function planResearchRequest(request, policy) {
  const hold=reason=>Object.freeze({schema:"plera-provider-plan-v1",status:"withhold",reason,networkUsed:false,authorityGranted:false,trainingEligible:false});
  if(!request||!policy||!Array.isArray(policy.providers)||policy.providers.length>100) return hold("invalid-input");
  const {providerId,lane,query,limit}=request;
  if(!token(providerId)||!LANES.has(lane)||typeof query!=="string"||!query.trim()||query.length>300||/[\u0000-\u001f\u007f]/u.test(query)||!Number.isInteger(limit)||limit<1||limit>10) return hold("invalid-request");
  const matching=policy.providers.filter(p=>p&&p.id===providerId);
  if(matching.length!==1) return hold("unknown-or-duplicate-provider");
  const p=matching[0];
  if(p.enabled!==true||p.referenceOnly!==true||p.termsReviewed!==true||!Array.isArray(p.lanes)||!p.lanes.includes(lane)||!Number.isInteger(p.maxResults)||p.maxResults<1||p.maxResults>10||limit>p.maxResults) return hold("provider-policy-ineligible");
  // No query, URL, credentials or learner identity in the returned plan.
  // A separately trusted broker must authenticate policy, actor, purpose and request.
  return Object.freeze({schema:"plera-provider-plan-v1",status:"candidate-review",providerId,lane,limit,queryLength:query.trim().length,requiresIndependentAuthorization:true,networkUsed:false,authorityGranted:false,trainingEligible:false});
}
