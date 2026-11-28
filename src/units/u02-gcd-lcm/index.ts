import type { UnitModule } from '../../engine/types';
import Explore from './Explore';
import Lesson from './Lesson';
import { generate, misconceptions } from './problems';

const unit: UnitModule = { generate, misconceptions, Explore, Lesson };
export default unit;
