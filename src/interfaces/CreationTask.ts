import { DownloadFilter } from './DownloadFilter';
import { Settings } from './Settings';
import { TwitterUser } from './TwitterUser';

export interface CreationTask {
  id: string;
  user: TwitterUser;
  filter: DownloadFilter;
  status: 'waiting' | 'active';
  completeCount: number;
  skipCount: number;
  // 创建任务时冻结的下载设置，保证整批任务保存到同一路径
  downloadSettings?: Settings['download'];
}
