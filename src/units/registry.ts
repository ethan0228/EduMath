import type { UnitModule } from '../engine/types';
import prime from './u01-prime';
import gcdLcm from './u02-gcd-lcm';
import fractionDiv from './u03-fraction-div';
import decimalDiv from './u04-decimal-div';
import circle from './u05-circle';
import ratio from './u06-ratio';
import scale from './u07-scale';
import mixedOps from './u08-mixed-ops';
import speed from './u09-speed';
import percent from './u10-percent';
import proportion from './u11-proportion';
import prism from './u12-prism';
import pieChart from './u13-pie-chart';
import problemSolving from './u14-problem-solving';

export interface UnitMeta {
  id: string;
  no: number;
  semester: '六上' | '六下';
  title: string;
  codes: string[]; // 108 課綱學習內容代碼
  emoji: string;
  summary: string;
  module?: UnitModule; // 尚未製作的單元沒有 module
}

export const UNITS: UnitMeta[] = [
  { id: 'prime', no: 1, semester: '六上', title: '20 以內的質數和質因數分解', codes: ['N-6-1'], emoji: '🌳', summary: '認識 20 以內的質數，用短除法做質因數分解', module: prime },
  { id: 'gcd-lcm', no: 2, semester: '六上', title: '最大公因數與最小公倍數', codes: ['N-6-2'], emoji: '🧱', summary: '鋪磁磚、公車同時發車', module: gcdLcm },
  { id: 'fraction-div', no: 3, semester: '六上', title: '分數的除法', codes: ['N-6-3'], emoji: '🥤', summary: '用量杯看懂「乘以除數的倒數」', module: fractionDiv },
  { id: 'decimal-div', no: 4, semester: '六上', title: '小數的除法', codes: ['N-6-4'], emoji: '🔢', summary: '直式中的小數點移動', module: decimalDiv },
  { id: 'circle', no: 5, semester: '六上', title: '圓周率、圓周長、圓面積、扇形面積', codes: ['S-6-3'], emoji: '🍕', summary: '分割圓形，理解圓面積公式', module: circle },
  { id: 'ratio', no: 6, semester: '六上', title: '比與比值', codes: ['N-6-6'], emoji: '🧃', summary: '調配果汁比濃度', module: ratio },
  { id: 'scale', no: 7, semester: '六上', title: '放大與縮小、地圖比例尺', codes: ['S-6-1', 'S-6-2'], emoji: '🗺️', summary: '用地圖量出真實距離', module: scale },
  { id: 'mixed-ops', no: 8, semester: '六下', title: '整數、分數、小數的四則應用問題', codes: ['N-6-5', 'R-6-1'], emoji: '🧮', summary: '用計算規律和概數解決生活問題', module: mixedOps },
  { id: 'speed', no: 9, semester: '六下', title: '速度', codes: ['N-6-7'], emoji: '🏃', summary: '時速、分速、秒速換算', module: speed },
  { id: 'percent', no: 10, semester: '六下', title: '基準量與比較量', codes: ['N-6-8'], emoji: '🏷️', summary: '百分率、打折、幾成', module: percent },
  { id: 'proportion', no: 11, semester: '六下', title: '數量關係', codes: ['R-6-2', 'R-6-3'], emoji: '📈', summary: '觀察數量關係，並用文字或符號表示', module: proportion },
  { id: 'prism', no: 12, semester: '六下', title: '柱體體積與表面積', codes: ['S-6-4'], emoji: '🧊', summary: '角柱、圓柱與展開圖', module: prism },
  { id: 'pie-chart', no: 13, semester: '六下', title: '圓形圖與可能性', codes: ['D-6-1', 'D-6-2'], emoji: '🥧', summary: '報讀與製作圓形圖，從資料比較可能性', module: pieChart },
  { id: 'problem-solving', no: 14, semester: '六下', title: '從數量關係列式解題', codes: ['N-6-9', 'R-6-4'], emoji: '🐔', summary: '雞兔問題、年齡問題、流水問題', module: problemSolving },
];

export function getUnit(id: string | undefined): UnitMeta | undefined {
  return UNITS.find((u) => u.id === id);
}
