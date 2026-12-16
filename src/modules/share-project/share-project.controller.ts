import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiTags,
} from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator';
import { ShareUserRole } from '../../database/models/share-user/share-user.model';
import { ShareProjectStatus } from '../../database/models/share-project/share-project.model';
import { ShareUserAuthGuard } from '../share-user/share-user-auth.guard';
import {
  ShareUserRoleGuard,
  ShareUserRoles,
} from '../share-user/share-user-role.guard';
import {
  CreateShareProjectCategoryDto,
  CreateShareProjectDto,
  RejectShareProjectDto,
  UpdateShareProjectCategoryDto,
  UpdateShareProjectDto,
  PublicCreateShareProjectDto,
  PublicInvestmentRequestDto,
  RecordProjectViewDto,
  ToggleOwnerLeadPermitDto,
} from './dto/share-project.dto';
import { ShareProjectService } from './share-project.service';

@ApiTags('Share Project')
@Controller('share-project')
export class ShareProjectController {
  constructor(
    private readonly service: ShareProjectService,
  ) {}

  @ApiBearerAuth()
  @UseGuards(ShareUserAuthGuard)
  @Post('owner/projects')
  create(
    @Req() req: any,
    @Body() dto: CreateShareProjectDto,
  ) {
    return this.service.create(req.user.id, dto);
  }
  @ApiBearerAuth()
  @UseGuards(ShareUserAuthGuard)
  @Put('owner/projects/:uuid')
  update(
    @Req() req: any,
    @Param('uuid', ParseUUIDPipe) uuid: string,
    @Body() dto: UpdateShareProjectDto,
  ) {
    return this.service.update(
      req.user.id,
      uuid,
      dto,
    );
  }
  @ApiBearerAuth()
  @UseGuards(ShareUserAuthGuard)
  @Get('owner/projects')
  mine(
    @Req() req: any,
    @Query('page') page = 1,
    @Query('limit') limit = 10,
    @Query('status') status?: ShareProjectStatus,
  ) {
    return this.service.findMine(
      req.user.id,
      Number(page),
      Number(limit),
      status,
    );
  }
  @ApiBearerAuth()
  @UseGuards(ShareUserAuthGuard)
  @Get('owner/projects/:uuid')
  mineOne(
    @Req() req: any,
    @Param('uuid', ParseUUIDPipe) uuid: string,
  ) {
    return this.service.findMineOne(
      req.user.id,
      uuid,
    );
  }
  @ApiBearerAuth()
  @UseGuards(ShareUserAuthGuard)
  @Post('owner/projects/:uuid/submit')
  submit(
    @Req() req: any,
    @Param('uuid', ParseUUIDPipe) uuid: string,
  ) {
    return this.service.submit(
      req.user.id,
      uuid,
      false,
    );
  }
  @ApiBearerAuth()
  @UseGuards(ShareUserAuthGuard)
  @Post('owner/projects/:uuid/resubmit')
  resubmit(
    @Req() req: any,
    @Param('uuid', ParseUUIDPipe) uuid: string,
  ) {
    return this.service.submit(
      req.user.id,
      uuid,
      true,
    );
  }
  @ApiBearerAuth()
  @UseGuards(ShareUserAuthGuard)
  @Get('owner/projects/:uuid/status')
  status(
    @Req() req: any,
    @Param('uuid', ParseUUIDPipe) uuid: string,
  ) {
    return this.service
      .findMineOne(req.user.id, uuid)
      .then((project) => ({
        status: project.status,
        rejectionReason: project.rejectionReason,
      }));
  }
  @ApiBearerAuth()
  @UseGuards(ShareUserAuthGuard)
  @Get('owner/projects/:uuid/submissions')
  submissionHistory(
    @Req() req: any,
    @Param('uuid', ParseUUIDPipe) uuid: string,
  ) {
    return this.service.submissionHistory(
      req.user.id,
      uuid,
    );
  }

  @ApiBearerAuth()
  @UseGuards(ShareUserAuthGuard)
  @Post('owner/projects/:uuid/publish-request')
  requestPublish(
    @Req() req: any,
    @Param('uuid', ParseUUIDPipe) uuid: string,
  ) {
    return this.service.requestPublish(
      req.user.id,
      uuid,
    );
  }

  @ApiBearerAuth()
  @UseGuards(ShareUserAuthGuard)
  @Post('owner/projects/:uuid/unpublish')
  sellerUnpublish(
    @Req() req: any,
    @Param('uuid', ParseUUIDPipe) uuid: string,
  ) {
    return this.service.sellerUnpublish(
      req.user.id,
      uuid,
    );
  }

  @ApiBearerAuth()
  @UseGuards(ShareUserAuthGuard)
  @Delete('owner/projects/:uuid')
  sellerDelete(
    @Req() req: any,
    @Param('uuid', ParseUUIDPipe) uuid: string,
  ) {
    return this.service.sellerDelete(
      req.user.id,
      uuid,
    );
  }

  @ApiBearerAuth()
  @UseGuards(ShareUserAuthGuard)
  @Get('owner/projects/:uuid/investors')
  projectInvestors(
    @Req() req: any,
    @Param('uuid', ParseUUIDPipe) uuid: string,
  ) {
    return this.service.findMineProjectInvestors(
      req.user.id,
      uuid,
    );
  }
  @ApiBearerAuth()
  @UseGuards(ShareUserAuthGuard)
  @Get('user/dashboard')
  userDashboard(@Req() req: any) {
    return this.service.userDashboard(
      req.user.id,
    );
  }
  @ApiBearerAuth()
  @UseGuards(ShareUserAuthGuard)
  @Get('user/portfolio')
  userPortfolio(@Req() req: any) {
    return this.service.userPortfolio(
      req.user.id,
    );
  }
  @ApiBearerAuth()
  @UseGuards(ShareUserAuthGuard)
  @Get('user/workspace')
  userWorkspace(@Req() req: any) {
    return this.service.userWorkspace(
      req.user.id,
    );
  }
  @ApiBearerAuth()
  @UseGuards(ShareUserAuthGuard)
  @Get('user/notifications')
  userNotifications(@Req() req: any) {
    return this.service.userNotifications(
      req.user.id,
    );
  }
  @ApiBearerAuth()
  @UseGuards(ShareUserAuthGuard)
  @Post('user/investments/prepare')
  prepareInvestment(
    @Req() req: any,
    @Body()
    dto: {
      projectUuid: string;
      quantity: number;
    },
  ) {
    return this.service.prepareInvestment(
      req.user.id,
      dto.projectUuid,
      Number(dto.quantity),
    );
  }
  @ApiBearerAuth()
  @UseGuards(
    ShareUserAuthGuard,
    ShareUserRoleGuard,
  )
  @ShareUserRoles(ShareUserRole.SUPER_ADMIN)
  @Get('admin/investments')
  adminInvestments(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
    @Query('projectUuid') projectUuid?: string,
    @Query('trash') trash?: string,
  ) {
    return this.service.adminInvestments(
      Number(page),
      Number(limit),
      projectUuid,
      trash === 'true',
    );
  }

  @ApiBearerAuth()
  @UseGuards(
    ShareUserAuthGuard,
    ShareUserRoleGuard,
  )
  @ShareUserRoles(ShareUserRole.SUPER_ADMIN)
  @Get('admin/projects')
  allProjects(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
    @Query('search') search?: string,
    @Query('status') status?: ShareProjectStatus,
  ) {
    return this.service.adminList(
      status,
      Number(page),
      Number(limit),
      search,
    );
  }
  @ApiBearerAuth()
  @UseGuards(
    ShareUserAuthGuard,
    ShareUserRoleGuard,
  )
  @ShareUserRoles(ShareUserRole.SUPER_ADMIN)
  @Get('admin/projects/pending')
  pending(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
  ) {
    return this.service.adminList(
      ShareProjectStatus.PENDING,
      Number(page),
      Number(limit),
    );
  }
  @ApiBearerAuth()
  @UseGuards(
    ShareUserAuthGuard,
    ShareUserRoleGuard,
  )
  @ShareUserRoles(ShareUserRole.SUPER_ADMIN)
  @Get('admin/projects/approved')
  approved(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
  ) {
    return this.service.adminList(
      ShareProjectStatus.APPROVED,
      Number(page),
      Number(limit),
    );
  }
  @ApiBearerAuth()
  @UseGuards(
    ShareUserAuthGuard,
    ShareUserRoleGuard,
  )
  @ShareUserRoles(ShareUserRole.SUPER_ADMIN)
  @Get('admin/projects/rejected')
  rejected(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
  ) {
    return this.service.adminList(
      ShareProjectStatus.REJECTED,
      Number(page),
      Number(limit),
    );
  }
  @ApiBearerAuth()
  @UseGuards(
    ShareUserAuthGuard,
    ShareUserRoleGuard,
  )
  @ShareUserRoles(ShareUserRole.SUPER_ADMIN)
  @Get('admin/projects/publish-requested')
  publishRequested(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
  ) {
    return this.service.adminList(
      ShareProjectStatus.PUBLISH_REQUESTED,
      Number(page),
      Number(limit),
    );
  }

  @ApiBearerAuth()
  @UseGuards(
    ShareUserAuthGuard,
    ShareUserRoleGuard,
  )
  @ShareUserRoles(ShareUserRole.SUPER_ADMIN)
  @Get('admin/projects/published')
  published(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
  ) {
    return this.service.adminList(
      ShareProjectStatus.PUBLISHED,
      Number(page),
      Number(limit),
    );
  }
  @ApiBearerAuth()
  @UseGuards(
    ShareUserAuthGuard,
    ShareUserRoleGuard,
  )
  @ShareUserRoles(ShareUserRole.SUPER_ADMIN)
  @Get('admin/projects/unpublished')
  unpublished(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
  ) {
    return this.service.adminList(
      ShareProjectStatus.UNPUBLISHED,
      Number(page),
      Number(limit),
    );
  }
  @ApiBearerAuth()
  @UseGuards(
    ShareUserAuthGuard,
    ShareUserRoleGuard,
  )
  @ShareUserRoles(ShareUserRole.SUPER_ADMIN)
  @Get('admin/projects/trash')
  trash(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
  ) {
    return this.service.adminTrash(
      Number(page),
      Number(limit),
    );
  }
  @ApiBearerAuth()
  @UseGuards(
    ShareUserAuthGuard,
    ShareUserRoleGuard,
  )
  @ShareUserRoles(ShareUserRole.SUPER_ADMIN)
  @Get('admin/projects/:uuid')
  adminDetails(
    @Param('uuid', ParseUUIDPipe) uuid: string,
  ) {
    return this.service.adminDetails(uuid);
  }
  @ApiBearerAuth()
  @UseGuards(
    ShareUserAuthGuard,
    ShareUserRoleGuard,
  )
  @ShareUserRoles(ShareUserRole.SUPER_ADMIN)
  @Post('admin/projects/:uuid/approve')
  approve(
    @Req() req: any,
    @Param('uuid', ParseUUIDPipe) uuid: string,
  ) {
    return this.service.transition(
      uuid,
      req.user.id,
      ShareProjectStatus.APPROVED,
    );
  }
  @ApiBearerAuth()
  @UseGuards(
    ShareUserAuthGuard,
    ShareUserRoleGuard,
  )
  @ShareUserRoles(ShareUserRole.SUPER_ADMIN)
  @Post('admin/projects/:uuid/reject')
  reject(
    @Req() req: any,
    @Param('uuid', ParseUUIDPipe) uuid: string,
    @Body() dto: RejectShareProjectDto,
  ) {
    return this.service.transition(
      uuid,
      req.user.id,
      ShareProjectStatus.REJECTED,
      dto.reason,
    );
  }
  @ApiBearerAuth()
  @UseGuards(
    ShareUserAuthGuard,
    ShareUserRoleGuard,
  )
  @ShareUserRoles(ShareUserRole.SUPER_ADMIN)
  @Post('admin/projects/:uuid/publish')
  publish(
    @Req() req: any,
    @Param('uuid', ParseUUIDPipe) uuid: string,
  ) {
    return this.service.transition(
      uuid,
      req.user.id,
      ShareProjectStatus.PUBLISHED,
    );
  }
  @ApiBearerAuth()
  @UseGuards(
    ShareUserAuthGuard,
    ShareUserRoleGuard,
  )
  @ShareUserRoles(ShareUserRole.SUPER_ADMIN)
  @Post('admin/projects/:uuid/unpublish')
  unpublish(
    @Req() req: any,
    @Param('uuid', ParseUUIDPipe) uuid: string,
  ) {
    return this.service.transition(
      uuid,
      req.user.id,
      ShareProjectStatus.UNPUBLISHED,
    );
  }
  @ApiBearerAuth()
  @UseGuards(
    ShareUserAuthGuard,
    ShareUserRoleGuard,
  )
  @ShareUserRoles(ShareUserRole.SUPER_ADMIN)
  @Delete('admin/projects/:uuid')
  remove(
    @Req() req: any,
    @Param('uuid', ParseUUIDPipe) uuid: string,
  ) {
    return this.service.softDelete(
      uuid,
      req.user.id,
    );
  }
  @ApiBearerAuth()
  @UseGuards(
    ShareUserAuthGuard,
    ShareUserRoleGuard,
  )
  @ShareUserRoles(ShareUserRole.SUPER_ADMIN)
  @Patch('admin/projects/:uuid/restore')
  restore(
    @Param('uuid', ParseUUIDPipe) uuid: string,
  ) {
    return this.service.restore(uuid);
  }

  @ApiBearerAuth()
  @UseGuards(
    ShareUserAuthGuard,
    ShareUserRoleGuard,
  )
  @ShareUserRoles(ShareUserRole.SUPER_ADMIN)
  @Get('admin/categories')
  allCategories() {
    return this.service.categoryList(false);
  }
  @ApiBearerAuth()
  @UseGuards(
    ShareUserAuthGuard,
    ShareUserRoleGuard,
  )
  @ShareUserRoles(ShareUserRole.SUPER_ADMIN)
  @Post('admin/categories')
  createCategory(
    @Body() dto: CreateShareProjectCategoryDto,
  ) {
    return this.service.createCategory(dto);
  }
  @ApiBearerAuth()
  @UseGuards(
    ShareUserAuthGuard,
    ShareUserRoleGuard,
  )
  @ShareUserRoles(ShareUserRole.SUPER_ADMIN)
  @Patch('admin/categories/:uuid')
  updateCategory(
    @Param('uuid', ParseUUIDPipe) uuid: string,
    @Body() dto: UpdateShareProjectCategoryDto,
  ) {
    return this.service.updateCategory(uuid, dto);
  }
  @ApiBearerAuth()
  @UseGuards(
    ShareUserAuthGuard,
    ShareUserRoleGuard,
  )
  @ShareUserRoles(ShareUserRole.SUPER_ADMIN)
  @Delete('admin/categories/:uuid')
  deleteCategory(
    @Param('uuid', ParseUUIDPipe) uuid: string,
  ) {
    return this.service.deleteCategory(uuid);
  }

  @Public()
  @Get('public/projects')
  publicProjects(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
  ) {
    return this.service.publicList(
      Number(page),
      Number(limit),
    );
  }
  @Public()
  @Get('public/projects/:uuid/thumbnail')
  async publicProjectThumbnail(
    @Param('uuid', ParseUUIDPipe) uuid: string,
    @Res() res: any,
  ) {
    const { buffer, contentType } = await this.service.getProjectThumbnailBuffer(uuid);
    if (!buffer) {
      return res.status(404).send('Not found');
    }
    res.setHeader('Content-Type', contentType || 'image/jpeg');
    res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
    return res.end(buffer);
  }

  @Public()
  @Get('public/projects/:uuid')
  publicProject(
    @Param('uuid', ParseUUIDPipe) uuid: string,
  ) {
    return this.service.publicOne(uuid);
  }
  @Public()
  @Get('public/categories')
  publicCategories() {
    return this.service.categoryList(true);
  }
  @Public()
  @Get('public/locations')
  publicLocations(
    @Query('search') search?: string,
  ) {
    return this.service.publicLocations(search);
  }
  @Public()
  @Get('public/portfolio')
  publicPortfolio(
    @Query('email') email?: string,
    @Query('phone') phone?: string,
    @Query('code') code?: string,
  ) {
    return this.service.publicPortfolio({
      email,
      phone,
      code,
    });
  }
  @Public()
  @Post('public/projects')
  publicCreateProject(
    @Body() dto: PublicCreateShareProjectDto,
  ) {
    return this.service.publicCreateProject(dto);
  }
  @Public()
  @Post('public/investments/request')
  publicInvestmentRequest(
    @Body() dto: PublicInvestmentRequestDto,
  ) {
    return this.service.publicInvestmentRequest(
      dto,
    );
  }
  @ApiBearerAuth()
  @UseGuards(
    ShareUserAuthGuard,
    ShareUserRoleGuard,
  )
  @ShareUserRoles(ShareUserRole.SUPER_ADMIN)
  @Post('admin/investments/:uuid/approve')
  approveInvestment(
    @Req() req: any,
    @Param('uuid', ParseUUIDPipe) uuid: string,
  ) {
    return this.service.reviewInvestment(
      uuid,
      req.user.id,
      true,
    );
  }
  @ApiBearerAuth()
  @UseGuards(
    ShareUserAuthGuard,
    ShareUserRoleGuard,
  )
  @ShareUserRoles(ShareUserRole.SUPER_ADMIN)
  @Post('admin/investments/:uuid/reject')
  rejectInvestment(
    @Req() req: any,
    @Param('uuid', ParseUUIDPipe) uuid: string,
    @Body() dto: RejectShareProjectDto,
  ) {
    return this.service.reviewInvestment(
      uuid,
      req.user.id,
      false,
      dto.reason,
    );
  }

  @ApiBearerAuth()
  @UseGuards(
    ShareUserAuthGuard,
    ShareUserRoleGuard,
  )
  @ShareUserRoles(ShareUserRole.SUPER_ADMIN)
  @Delete('admin/investments/:uuid')
  softDeleteInvestment(
    @Param('uuid', ParseUUIDPipe) uuid: string,
  ) {
    return this.service.softDeleteInvestment(
      uuid,
    );
  }

  @ApiBearerAuth()
  @UseGuards(
    ShareUserAuthGuard,
    ShareUserRoleGuard,
  )
  @ShareUserRoles(ShareUserRole.SUPER_ADMIN)
  @Patch('admin/investments/:uuid/restore')
  restoreInvestment(
    @Param('uuid', ParseUUIDPipe) uuid: string,
  ) {
    return this.service.restoreInvestment(uuid);
  }

  // ==================== SHARE PROJECT COMPARE ====================
  @ApiBearerAuth()
  @UseGuards(ShareUserAuthGuard)
  @Get('compare')
  getCompareList(@Req() req: any) {
    return this.service.getUserCompareList(req.user.id);
  }

  @ApiBearerAuth()
  @UseGuards(ShareUserAuthGuard)
  @Post('compare/toggle')
  toggleCompare(
    @Req() req: any,
    @Body('projectUuid') projectUuid: string,
  ) {
    return this.service.toggleProjectCompare(req.user.id, projectUuid);
  }

  @ApiBearerAuth()
  @UseGuards(ShareUserAuthGuard)
  @Delete('compare/:uuid')
  removeCompare(
    @Req() req: any,
    @Param('uuid') uuid: string,
  ) {
    return this.service.removeProjectCompare(req.user.id, uuid);
  }

  @ApiBearerAuth()
  @UseGuards(ShareUserAuthGuard)
  @Delete('compare')
  clearCompare(@Req() req: any) {
    return this.service.clearUserCompare(req.user.id);
  }

  // ==================== BUYER VIEW LOGS, FAVORITES & OWNER LEADS ====================
  @Public()
  @Post('public/projects/:uuid/view')
  recordProjectView(
    @Param('uuid', ParseUUIDPipe) uuid: string,
    @Body() dto: RecordProjectViewDto,
    @Req() req: any,
  ) {
    const ip =
      (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
      req.ip ||
      req.socket?.remoteAddress ||
      '';
    const userAgent = (req.headers['user-agent'] as string) || '';
    const authUser = req.user || (dto.viewerId ? { id: dto.viewerId } : undefined);
    return this.service.recordProjectView(uuid, dto, authUser, ip, userAgent);
  }

  @ApiBearerAuth()
  @UseGuards(ShareUserAuthGuard)
  @Get('favorites')
  getFavorites(@Req() req: any) {
    return this.service.getUserFavorites(req.user.id);
  }

  @ApiBearerAuth()
  @UseGuards(ShareUserAuthGuard)
  @Get('favorites/status/:uuid')
  getFavoriteStatus(
    @Req() req: any,
    @Param('uuid', ParseUUIDPipe) uuid: string,
  ) {
    return this.service.getFavoriteStatus(req.user.id, uuid);
  }

  @ApiBearerAuth()
  @UseGuards(ShareUserAuthGuard)
  @Post('favorites/toggle')
  toggleFavorite(
    @Req() req: any,
    @Body('projectUuid') projectUuid: string,
  ) {
    return this.service.toggleProjectFavorite(req.user.id, projectUuid);
  }

  @ApiBearerAuth()
  @UseGuards(ShareUserAuthGuard, ShareUserRoleGuard)
  @ShareUserRoles(ShareUserRole.SUPER_ADMIN)
  @Get('admin/analytics/views')
  adminProjectViews(@Query('projectUuid') projectUuid?: string) {
    return this.service.adminProjectViews(projectUuid);
  }

  @ApiBearerAuth()
  @UseGuards(ShareUserAuthGuard, ShareUserRoleGuard)
  @ShareUserRoles(ShareUserRole.SUPER_ADMIN)
  @Get('admin/analytics/favorites')
  adminProjectFavorites(@Query('projectUuid') projectUuid?: string) {
    return this.service.adminProjectFavorites(projectUuid);
  }

  @ApiBearerAuth()
  @UseGuards(ShareUserAuthGuard, ShareUserRoleGuard)
  @ShareUserRoles(ShareUserRole.SUPER_ADMIN)
  @Patch('admin/projects/:uuid/owner-lead-permit')
  setOwnerLeadPermit(
    @Param('uuid', ParseUUIDPipe) uuid: string,
    @Body() dto: ToggleOwnerLeadPermitDto,
  ) {
    return this.service.setOwnerLeadPermit(uuid, dto.allowOwnerLeadView);
  }

  @ApiBearerAuth()
  @UseGuards(ShareUserAuthGuard)
  @Get('user/projects/:uuid/interested-leads')
  ownerInterestedLeads(
    @Req() req: any,
    @Param('uuid', ParseUUIDPipe) uuid: string,
  ) {
    return this.service.ownerProjectInterestedLeads(req.user.id, uuid);
  }
}
