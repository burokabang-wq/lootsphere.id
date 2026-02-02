import { describe, it, expect, beforeAll } from 'vitest';
import { appRouter } from './routers';
import type { TrpcContext } from './_core/context';

type AuthenticatedUser = NonNullable<TrpcContext['user']>;

function createAdminContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: 'test-admin',
    email: 'admin@test.com',
    name: 'Test Admin',
    loginMethod: 'manus',
    role: 'admin',
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: 'https',
      headers: {},
    } as TrpcContext['req'],
    res: {
      clearCookie: () => {},
    } as TrpcContext['res'],
  };

  return ctx;
}

describe('Brand Management Tests', () => {
  let adminCaller: any;
  let testBrandId: number;

  beforeAll(async () => {
    const ctx = createAdminContext();
    adminCaller = appRouter.createCaller(ctx);

    // Create a test brand
    const brand = await adminCaller.brands.create({
      categoryId: 1,
      name: 'Test Brand Original',
      slug: 'test-brand-original',
      description: 'Test brand description',
      isActive: true,
      isFeatured: false,
    });
    testBrandId = brand.id;
  });

  it('should update brand name successfully', async () => {
    const newName = 'Test Brand Updated';
    
    await adminCaller.brands.update({
      id: testBrandId,
      name: newName,
    });

    const brands = await adminCaller.brands.list();
    const updatedBrand = brands.find((b: any) => b.id === testBrandId);
    
    expect(updatedBrand).toBeDefined();
    expect(updatedBrand.name).toBe(newName);
  });

  it('should update brand logo URL successfully', async () => {
    const newLogoUrl = 'https://example.com/new-logo.png';
    
    await adminCaller.brands.update({
      id: testBrandId,
      logoUrl: newLogoUrl,
    });

    const brands = await adminCaller.brands.list();
    const updatedBrand = brands.find((b: any) => b.id === testBrandId);
    
    expect(updatedBrand).toBeDefined();
    expect(updatedBrand.logoUrl).toBe(newLogoUrl);
  });

  it('should update both brand name and logo together', async () => {
    const newName = 'Test Brand Final';
    const newLogoUrl = 'https://example.com/final-logo.png';
    
    await adminCaller.brands.update({
      id: testBrandId,
      name: newName,
      logoUrl: newLogoUrl,
    });

    const brands = await adminCaller.brands.list();
    const updatedBrand = brands.find((b: any) => b.id === testBrandId);
    
    expect(updatedBrand).toBeDefined();
    expect(updatedBrand.name).toBe(newName);
    expect(updatedBrand.logoUrl).toBe(newLogoUrl);
  });
});
