import type {
  ShareProjectCompareAttributes,
  ShareProjectCompareCreationAttributes,
} from '../../types/shareprojectcompare.types';

import { BelongsTo, Column, DataType, ForeignKey, Table } from 'sequelize-typescript';
import { BaseModel } from '../../base.model';
import { ShareProject } from './share-project.model';
import { ShareUser } from '../share-user/share-user.model';

@Table({
  tableName: 'share_project_compares',
  timestamps: true,
  paranoid: true,
  underscored: true,
})
export class ShareProjectCompare extends BaseModel<
  ShareProjectCompareAttributes,
  ShareProjectCompareCreationAttributes
> {
  @ForeignKey(() => ShareUser)
  @Column({ type: DataType.BIGINT, allowNull: false, field: 'user_id' })
  declare userId: number;

  @BelongsTo(() => ShareUser, 'userId')
  declare user?: ShareUser;

  @ForeignKey(() => ShareProject)
  @Column({ type: DataType.UUID, allowNull: false, field: 'project_uuid' })
  declare projectId: string;

  @BelongsTo(() => ShareProject, { foreignKey: 'projectId', targetKey: 'uuid' })
  declare project?: ShareProject;
}
