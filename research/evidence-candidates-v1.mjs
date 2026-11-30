import {prepareResearchReferences} from "./reference-envelope-v1.mjs";
// Offline projection into Creative Spark's evidence input vocabulary.
// No claim assertion, verification, independence, or memory promotion.
export function projectEvidenceCandidates(envelope) {
  if (!envelope || envelope.schema !== "plera-research-reference-v1" ||
      !Array.isArray(envelope.references) || envelope.references.length > 25) throw Error("INVALID_ENVELOPE");
  const normalized = prepareResearchReferences({lane:envelope.lane, records:envelope.references.map(r=>({
    id:r.id,title:r.title,url:r.url,publisher:r.publisher,observedAt:r.observedAtClaim,excerpt:r.excerpt
  }))});
  const evidence=normalized.references.map(r=>Object.freeze({
    evidenceId:"plera:"+r.id,sourceId:"plera:"+r.id,
    lineageId:"plera:unresolved-lineage",
    sourceClass:"retrieved-content",role:"contextualizes",
    title:r.title,publisher:r.publisher,citation:r.url,excerpt:r.excerpt,
    publicationDate:"",accessDate:"",sourceLevel:"unknown",
    review:"needs-review",independentlyCorroborated:false,
    limitations:"Caller-supplied reference; source, observation date and independence not authenticated.",
    metadata:Object.freeze({observedAtClaim:r.observedAtClaim,provenanceAuthenticated:false,trainingEligible:false})
  }));
  return Object.freeze({schema:"plera-evidence-candidates-v1",lane:normalized.lane,
    evidence:Object.freeze(evidence),claimStatus:"unresolved",reviewRequired:true,
    verificationCertified:false,authorityGranted:false,trainingEligible:false,
    durableMemoryAllowed:false,canonMutationAllowed:false,networkUsed:false});
}
