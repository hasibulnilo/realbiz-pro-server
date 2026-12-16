import { BelongsTo, Column, DataType, ForeignKey, Table } from 'sequelize-typescript';
import { BaseModel } from '../../base.model';
import { ShareProject } from './share-project.model';
import { ShareUser } from '../share-user/share-user.model';

@Table({
  tableName: 'share_project_favorites',
  timestamps: true,
  paranoid: true,
  underscored: true,
})
export class ShareProjectFavorite extends BaseModel<any, any> {
  @ForeignKey(() => ShareProject)
  @Column({ type: DataType.UUID, allowNull: false, field: 'project_uuid' })
  declare projectId: string;

  @BelongsTo(() => ShareProject, { foreignKey: 'projectId', targetKey: 'uuid' })
  declare project?: ShareProject;

  @ForeignKey(() => ShareUser)
  @Column({ type: DataType.BIGINT, allowNull: false, field: 'user_id' })
  declare userId: number;

  @BelongsTo(() => ShareUser, 'userId')
  declare user?: ShareUser;

  @Column({ type: DataType.STRING(200), allowNull: true, field: 'user_name' })
  declare userName?: string | null;

  @Column({ type: DataType.STRING(200), allowNull: true, field: 'user_email' })
  declare userEmail?: string | null;

  @Column({ type: DataType.STRING(60), allowNull: true, field: 'user_phone' })
  declare userPhone?: string | null;
}
