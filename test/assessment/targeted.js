/* Targeted recommendations (Codex R2 recommendation-adapter, same logic, wrapped for the browser and Node). Pure function.
   Unknown, unanswered, unreviewed and teacher-assessed items produce no evidence. Reading and writing verdicts count only when the teacher confirmed the mapped target. */
(function(root){
  function recommendTargeted(report, verdictFile, weaknessMap, confirmedTargetsByItem){
    confirmedTargetsByItem = confirmedTargetsByItem || {};
    if (!report || report.schema !== 'angolon.assessment.v6' || !Array.isArray(report.items)) return [];
    const verdicts = (verdictFile && verdictFile.verdicts) || {}, mapping = (weaknessMap && weaknessMap.matched) || {}, gaps = new Map(), seen = new Set(), has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
    for (const item of report.items) {
      if (!item || typeof item.id !== 'string' || seen.has(item.id) || item.status === 'unanswered' || typeof item.response !== 'string' || !item.response.trim() || !has(mapping, item.id) || !has(verdicts, item.id)) continue;
      const match = mapping[item.id], verdict = verdicts[item.id];
      if (verdict !== 'incorrect' && verdict !== 'partial') continue;
      if (['reading', 'writing'].includes(match.evidence_skill) || item.id === 'v18') {
        const confirmed = has(confirmedTargetsByItem, item.id) ? confirmedTargetsByItem[item.id] : [];
        if (!Array.isArray(confirmed) || !confirmed.includes(match.teaching_target_id)) continue;
      }
      seen.add(item.id);
      if (!gaps.has(match.teaching_target_id)) gaps.set(match.teaching_target_id, {teaching_target_id: match.teaching_target_id, evidence: [], recommendations: new Map(), weight: 0, fallback_href: match.fallback_href});
      const gap = gaps.get(match.teaching_target_id); gap.evidence.push({assessment_item_id: item.id, verdict}); gap.weight += verdict === 'incorrect' ? 2 : 1;
      for (const card of match.practice) gap.recommendations.set(card.exercise_id, card);
    }
    return [...gaps.values()].sort((a, b) => b.weight - a.weight || a.teaching_target_id.localeCompare(b.teaching_target_id)).slice(0, 3).map(g => { const {recommendations, weight, ...rest} = g; return Object.assign({}, rest, {practice: [...recommendations.values()].slice(0, 4)}); });
  }
  root.AngolonTargeted = {recommendTargeted};
  if (typeof module !== 'undefined') module.exports = root.AngolonTargeted;
})(typeof window === 'undefined' ? globalThis : window);
