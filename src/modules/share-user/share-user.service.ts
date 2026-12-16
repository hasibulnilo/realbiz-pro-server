import { BadRequestException, ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/sequelize';
import * as argon2 from 'argon2';
import { randomBytes, createHash } from 'crypto';
import { Op } from 'sequelize';
import { ShareUser, ShareUserRole, ShareUserStatus } from '../../database/models/share-user/share-user.model';
import { SysUser } from '../../database/models/system/sys_user.model';
import {
  ChangeShareUserPasswordDto,
  ForgotShareUserPasswordDto,
  LoginShareUserDto,
  RefreshShareUserTokenDto,
  RegisterShareUserDto,
  ResetShareUserPasswordDto,
  UpdateShareUserProfileDto,
  VerifyShareUserEmailDto,
} from './dto/share-user-auth.dto';

@Injectable()
export class ShareUserService {
  constructor(
    @InjectModel(ShareUser) private readonly userModel: typeof ShareUser,
    @InjectModel(SysUser) private readonly sysUserModel: typeof SysUser,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  private get secret() {
    return this.configService.get<string>('SHARE_PROJECT_JWT_SECRET') || 'share-project-development-secret';
  }

  private hashToken(token: string) {
    return createHash('sha256').update(token).digest('hex');
  }

  private async tokens(user: ShareUser) {
    const payload = { sub: user.id, uuid: user.uuid, email: user.email, role: user.role, authType: 'share-user' };
    const accessToken = await this.jwtService.signAsync(payload, { secret: this.secret, expiresIn: '1h' });
    const refreshToken = randomBytes(48).toString('hex');
    await user.update({ refreshTokenHash: this.hashToken(refreshToken), lastLoginAt: new Date() });
    return { accessToken, tokenType: 'Bearer', refreshToken, expiresIn: 3600, user: this.safeUser(user) };
  }

  private safeUser(user: ShareUser) {
    const role = user.email === 'owner@shareproject.com' ? ShareUserRole.OWNER : user.role;
    return {
      id: user.id,
      uuid: user.uuid,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role,
      userType: (user as any).userType || 'seller',
      profile: (user as any).profile || {},
      status: user.status,
      emailVerified: user.emailVerified,
      createdAt: user.createdAt,
    };
  }

  async register(dto: RegisterShareUserDto) {
    const existing = await this.userModel.findOne({ where: { [Op.or]: [{ email: dto.email }, ...(dto.phone ? [{ phone: dto.phone }] : [])] } });
    if (existing) throw new ConflictException('A Share User with this email or phone already exists');
    const passwordHash = await argon2.hash(dto.password);
    const verificationToken = randomBytes(32).toString('hex');
    const user = await this.userModel.create({
      name: dto.name,
      email: dto.email,
      phone: dto.phone,
      passwordHash,
      role: ShareUserRole.OWNER,
      userType: dto.userType || 'seller',
      profile: dto.profile || {},
      status: ShareUserStatus.PENDING,
      emailVerified: false,
      emailVerificationTokenHash: this.hashToken(verificationToken),
    } as any);
    return { message: 'Registration successful. Verify your email.', verificationToken: process.env.NODE_ENV === 'production' ? undefined : verificationToken, user: this.safeUser(user) };
  }

  async login(dto: LoginShareUserDto) {
    const identifier = (dto.email || '').trim();
    const user = await this.userModel.findOne({
      where: {
        [Op.or]: [
          { email: identifier },
          { name: identifier },
          ...(identifier ? [{ phone: identifier }] : []),
        ],
      },
    });
    if (!user || user.status === ShareUserStatus.BLOCKED) throw new UnauthorizedException('Invalid credentials');
    if (!(await argon2.verify(user.passwordHash, dto.password))) throw new UnauthorizedException('Invalid credentials');
    if (user.email === 'owner@shareproject.com' && user.role !== ShareUserRole.OWNER) {
      await user.update({ role: ShareUserRole.OWNER });
      user.role = ShareUserRole.OWNER;
    }
    return this.tokens(user);
  }

  async logout(userId: number) {
    const user = await this.userModel.findByPk(userId);
    if (!user) throw new NotFoundException('Share User not found');
    await user.update({ refreshTokenHash: null });
    return { message: 'Logged out successfully' };
  }

  async forgotPassword(dto: ForgotShareUserPasswordDto) {
    const user = await this.userModel.findOne({ where: { email: dto.email } });
    if (!user) return { message: 'If the account exists, reset instructions have been sent.' };
    const token = randomBytes(32).toString('hex');
    await user.update({ passwordResetTokenHash: this.hashToken(token), passwordResetExpiresAt: new Date(Date.now() + 30 * 60 * 1000) });
    return { message: 'If the account exists, reset instructions have been sent.', resetToken: process.env.NODE_ENV === 'production' ? undefined : token };
  }

  async resetPassword(dto: ResetShareUserPasswordDto) {
    const hash = this.hashToken(dto.token);
    const user = await this.userModel.findOne({ where: { passwordResetTokenHash: hash } });
    if (!user || !user.passwordResetExpiresAt || user.passwordResetExpiresAt < new Date()) throw new BadRequestException('Reset token is invalid or expired');
    await user.update({ passwordHash: await argon2.hash(dto.password), passwordResetTokenHash: null, passwordResetExpiresAt: null });
    return { message: 'Password reset successful' };
  }

  async verifyEmail(dto: VerifyShareUserEmailDto) {
    const hash = this.hashToken(dto.token);
    const user = await this.userModel.findOne({ where: { emailVerificationTokenHash: hash } });
    if (!user) throw new BadRequestException('Verification token is invalid');
    await user.update({ emailVerified: true, status: ShareUserStatus.ACTIVE, emailVerificationTokenHash: null });
    return { message: 'Email verified successfully' };
  }

  async refresh(dto: RefreshShareUserTokenDto) {
    const hash = this.hashToken(dto.refreshToken);
    const user = await this.userModel.findOne({ where: { refreshTokenHash: hash } });
    if (!user || user.status === ShareUserStatus.BLOCKED) throw new UnauthorizedException('Refresh token is invalid');
    return this.tokens(user);
  }

  async profile(userId: number) {
    const user = await this.userModel.findByPk(userId);
    if (!user) throw new NotFoundException('Share User not found');
    return this.safeUser(user);
  }

  async updateProfile(userId: number, dto: UpdateShareUserProfileDto) {
    const user = await this.userModel.findByPk(userId);
    if (!user) throw new NotFoundException('Share User not found');
    await user.update(dto);
    return this.safeUser(user);
  }

  async changePassword(userId: number, dto: ChangeShareUserPasswordDto) {
    const user = await this.userModel.findByPk(userId);
    if (!user) throw new NotFoundException('Share User not found');
    if (!(await argon2.verify(user.passwordHash, dto.currentPassword))) throw new BadRequestException('Current password is incorrect');
    await user.update({ passwordHash: await argon2.hash(dto.newPassword), refreshTokenHash: null });
    return { message: 'Password changed successfully' };
  }

  async findAll(page = 1, limit = 10) {
    const { rows, count } = await this.userModel.findAndCountAll({ offset: (page - 1) * limit, limit, order: [['createdAt', 'DESC']] });
    return { data: rows.map((user) => this.safeUser(user)), meta: { total: count, page, limit, totalPages: Math.ceil(count / limit) } };
  }

  async findOne(uuid: string) {
    const user = await this.userModel.findOne({ where: { uuid } });
    if (!user) throw new NotFoundException('Share User not found');
    return this.safeUser(user);
  }

  async setBlocked(uuid: string, blocked: boolean) {
    const user = await this.userModel.findOne({ where: { uuid } });
    if (!user) throw new NotFoundException('Share User not found');
    await user.update({ status: blocked ? ShareUserStatus.BLOCKED : ShareUserStatus.ACTIVE, refreshTokenHash: blocked ? null : user.refreshTokenHash });
    return this.safeUser(user);
  }

  async softDelete(uuid: string) {
    const user = await this.userModel.findOne({ where: { uuid } });
    if (!user) throw new NotFoundException('Share User not found');
    await user.destroy();
    return { message: 'Share User deleted successfully (soft delete)' };
  }

  async restoreUser(uuid: string) {
    const user = await this.userModel.findOne({ where: { uuid }, paranoid: false });
    if (!user) throw new NotFoundException('Share User not found');
    await user.restore();
    return { message: 'Share User restored successfully', user: this.safeUser(user) };
  }

  async adminCreateUser(dto: RegisterShareUserDto) {
    const existing = await this.userModel.findOne({ where: { [Op.or]: [{ email: dto.email }, ...(dto.phone ? [{ phone: dto.phone }] : [])] } });
    if (existing) throw new ConflictException('A Share User with this email or phone already exists');
    const passwordHash = await argon2.hash(dto.password);
    const userType = dto.userType === 'buyer' ? 'buyer' : 'seller';
    const user = await this.userModel.create({
      name: dto.name,
      email: dto.email,
      phone: dto.phone,
      passwordHash,
      role: ShareUserRole.OWNER,
      userType,
      profile: dto.profile || {},
      status: ShareUserStatus.ACTIVE,
      emailVerified: true,
    } as any);
    return { message: 'Share User created successfully.', user: this.safeUser(user) };
  }

  async adminUpdateUser(uuid: string, data: { name?: string; phone?: string; password?: string }) {
    const user = await this.userModel.findOne({ where: { uuid } });
    if (!user) throw new NotFoundException('Share User not found');
    const updates: Record<string, unknown> = {};
    if (data.name) updates.name = data.name;
    if (data.phone !== undefined) updates.phone = data.phone || null;
    if (data.password) updates.passwordHash = await argon2.hash(data.password);
    await user.update(updates);
    return this.safeUser(user);
  }

  async registerSuperAdmin(dto: RegisterShareUserDto) {
    const existing = await this.userModel.findOne({
      where: {
        [Op.or]: [
          { email: dto.email },
          ...(dto.phone ? [{ phone: dto.phone }] : []),
        ],
      },
    });

    const passwordHash = await argon2.hash(dto.password);

    let user: ShareUser;
    if (existing) {
      await existing.update({
        name: dto.name || existing.name,
        role: ShareUserRole.SUPER_ADMIN,
        status: ShareUserStatus.ACTIVE,
        emailVerified: true,
        passwordHash,
      });
      user = existing;
    } else {
      user = await this.userModel.create({
        name: dto.name,
        email: dto.email,
        phone: dto.phone,
        passwordHash,
        role: ShareUserRole.SUPER_ADMIN,
        status: ShareUserStatus.ACTIVE,
        emailVerified: true,
      } as any);
    }

    try {
      const existingSysUser = await this.sysUserModel.findOne({
        where: { email: dto.email },
      });
      if (existingSysUser) {
        await existingSysUser.update({
          name: dto.name || existingSysUser.name,
          isSuperUser: true,
          isActive: true,
          password: passwordHash,
          passwordHash,
        });
      } else {
        await this.sysUserModel.create({
          name: dto.name,
          email: dto.email,
          username: dto.email.split('@')[0],
          password: passwordHash,
          passwordHash,
          phone: dto.phone,
          isSuperUser: true,
          isActive: true,
        } as any);
      }
    } catch (e) {
      console.warn('Could not sync sysUser for super admin:', e);
    }

    const tokens = await this.tokens(user);
    return {
      message: 'Super Admin registered successfully.',
      ...tokens,
    };
  }

  /* ==================== WISHLIST METHODS ==================== */

  private wishlistTableReady = false;

  private async initWishlistTable() {
    if (this.wishlistTableReady) return;
    try {
      if (this.userModel.sequelize) {
        await this.userModel.sequelize.query(`
          CREATE TABLE IF NOT EXISTS share_user_wishlists (
            id SERIAL PRIMARY KEY,
            user_id INTEGER NOT NULL,
            project_uuid VARCHAR(100) NOT NULL,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            CONSTRAINT uq_share_user_wishlist UNIQUE (user_id, project_uuid)
          );
        `);
        this.wishlistTableReady = true;
      }
    } catch (err) {
      console.warn('Could not auto-create share_user_wishlists table:', err);
    }
  }

  async getWishlist(userId: number) {
    await this.initWishlistTable();
    try {
      if (!this.userModel.sequelize) return { success: true, projectUuids: [] };
      const [rows] = await this.userModel.sequelize.query(
        `SELECT project_uuid FROM share_user_wishlists WHERE user_id = :userId ORDER BY created_at DESC;`,
        { replacements: { userId } }
      );
      const projectUuids = Array.isArray(rows) ? (rows as any[]).map((r) => r.project_uuid) : [];
      return { success: true, projectUuids };
    } catch (err: any) {
      return { success: true, projectUuids: [], message: err.message };
    }
  }

  async toggleWishlist(userId: number, projectUuid: string) {
    if (!projectUuid) throw new BadRequestException('Project UUID is required');
    await this.initWishlistTable();
    try {
      if (!this.userModel.sequelize) return { success: true, wishlisted: false, projectUuid };
      const [existing] = await this.userModel.sequelize.query(
        `SELECT id FROM share_user_wishlists WHERE user_id = :userId AND project_uuid = :projectUuid LIMIT 1;`,
        { replacements: { userId, projectUuid } }
      );
      if (Array.isArray(existing) && existing.length > 0) {
        await this.userModel.sequelize.query(
          `DELETE FROM share_user_wishlists WHERE user_id = :userId AND project_uuid = :projectUuid;`,
          { replacements: { userId, projectUuid } }
        );
        return { success: true, wishlisted: false, projectUuid, message: 'Removed from wishlist' };
      } else {
        await this.userModel.sequelize.query(
          `INSERT INTO share_user_wishlists (user_id, project_uuid, created_at, updated_at) 
           VALUES (:userId, :projectUuid, NOW(), NOW())
           ON CONFLICT (user_id, project_uuid) DO NOTHING;`,
          { replacements: { userId, projectUuid } }
        );
        return { success: true, wishlisted: true, projectUuid, message: 'Added to wishlist' };
      }
    } catch (err: any) {
      return { success: false, wishlisted: false, projectUuid, message: err.message };
    }
  }

  async addToWishlist(userId: number, projectUuid: string) {
    if (!projectUuid) throw new BadRequestException('Project UUID is required');
    await this.initWishlistTable();
    try {
      if (this.userModel.sequelize) {
        await this.userModel.sequelize.query(
          `INSERT INTO share_user_wishlists (user_id, project_uuid, created_at, updated_at) 
           VALUES (:userId, :projectUuid, NOW(), NOW())
           ON CONFLICT (user_id, project_uuid) DO NOTHING;`,
          { replacements: { userId, projectUuid } }
        );
      }
      return { success: true, wishlisted: true, projectUuid };
    } catch (err: any) {
      return { success: false, wishlisted: false, projectUuid, message: err.message };
    }
  }

  async removeFromWishlist(userId: number, projectUuid: string) {
    if (!projectUuid) throw new BadRequestException('Project UUID is required');
    await this.initWishlistTable();
    try {
      if (this.userModel.sequelize) {
        await this.userModel.sequelize.query(
          `DELETE FROM share_user_wishlists WHERE user_id = :userId AND project_uuid = :projectUuid;`,
          { replacements: { userId, projectUuid } }
        );
      }
      return { success: true, wishlisted: false, projectUuid };
    } catch (err: any) {
      return { success: false, wishlisted: false, projectUuid, message: err.message };
    }
  }
}
