import { BelongsTo, Column, DataType, ForeignKey, Table } from 'sequelize-typescript';
import { BaseModel } from '../../base.model';
import { ShareProject } from './share-project.model';
import { ShareUser } from '../share-user/share-user.model';

@Table({
  tableName: 'share_project_views',
  timestamps: true,
  paranoid: true,
  underscored: true,
})
export class ShareProjectView extends BaseModel<any, any> {
  @ForeignKey(() => ShareProject)
  @Column({ type: DataType.UUID, allowNull: false, field: 'project_uuid' })
  declare projectId: string;

  @BelongsTo(() => ShareProject, { foreignKey: 'projectId', targetKey: 'uuid' })
  declare project?: ShareProject;

  @ForeignKey(() => ShareUser)
  @Column({ type: DataType.BIGINT, allowNull: true, field: 'viewer_id' })
  declare viewerId?: number | null;

  @BelongsTo(() => ShareUser, 'viewerId')
  declare viewer?: ShareUser;

  @Column({ type: DataType.STRING(200), allowNull: true, field: 'viewer_name' })
  declare viewerName?: string | null;

  @Column({ type: DataType.STRING(200), allowNull: true, field: 'viewer_email' })
  declare viewerEmail?: string | null;

  @Column({ type: DataType.STRING(60), allowNull: true, field: 'viewer_phone' })
  declare viewerPhone?: string | null;

  @Column({ type: DataType.STRING(160), allowNull: true, field: 'visitor_key' })
  declare visitorKey?: string | null;

  @Column({ type: DataType.STRING(80), allowNull: true, field: 'ip_address' })
  declare ipAddress?: string | null;

  @Column({ type: DataType.STRING(500), allowNull: true, field: 'user_agent' })
  declare userAgent?: string | null;

  @Column({ type: DataType.DATE, allowNull: false, defaultValue: DataType.NOW, field: 'viewed_at' })
  declare viewedAt: Date;
}
