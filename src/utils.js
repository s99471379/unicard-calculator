// 計算工具 (移植自原生版本)
export const BASE_RATE = 0.01;
export const ADD_RATE_NO_UP = 0.025;
export const ADD_RATE_UP = 0.035;
export const CAP_NO_UP = 1000;
export const CAP_UP = 5000;

export function calcActualRounded(specialAmount, up=false){
  const addRate = up ? ADD_RATE_UP : ADD_RATE_NO_UP;
  const cap = up ? CAP_UP : CAP_NO_UP;
  const baseRaw = specialAmount * BASE_RATE;
  const addRaw = specialAmount * addRate;
  const addCapped = Math.min(addRaw, cap);
  const baseRounded = Math.round(baseRaw);
  const addRounded = Math.round(addCapped);
  return { baseRounded, addRounded, total: baseRounded + addRounded, capApplied: addRaw>cap };
}
