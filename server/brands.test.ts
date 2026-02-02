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
  const timestamp = Date.now();

  beforeAll(async () => {
    const ctx = createAdminContext();
    adminCaller = appRouter.createCaller(ctx);

    // Create a test brand with unique slug
    const brand = await adminCaller.brands.create({
      categoryId: 1,
      name: `Test Brand Original ${timestamp}`,
      slug: `test-brand-original-${timestamp}`,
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

  it('should update brand category successfully', async () => {
    const newCategoryId = 2; // Change from Games (1) to Vouchers (2)
    
    await adminCaller.brands.update({
      id: testBrandId,
      categoryId: newCategoryId,
    });

    const brands = await adminCaller.brands.list();
    const updatedBrand = brands.find((b: any) => b.id === testBrandId);
    
    expect(updatedBrand).toBeDefined();
    expect(updatedBrand.categoryId).toBe(newCategoryId);
  });

  it('should delete brand successfully', async () => {
    // Create a brand specifically for deletion test
    const deleteTimestamp = Date.now();
    const brandToDelete = await adminCaller.brands.create({
      categoryId: 1,
      name: `Brand To Delete ${deleteTimestamp}`,
      slug: `brand-to-delete-${deleteTimestamp}`,
      description: 'This brand will be deleted',
      isActive: true,
      isFeatured: false,
    });

    // Delete the brand
    await adminCaller.brands.delete({ id: brandToDelete.id });

    // Verify it's deleted
    const brands = await adminCaller.brands.list();
    const deletedBrand = brands.find((b: any) => b.id === brandToDelete.id);
    
    expect(deletedBrand).toBeUndefined();
  });
});
