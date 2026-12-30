/** Provider boundary: the production engine consumes local rights-declared image assets.
 * Future providers must return the same artifact shape; no network/generation is enabled here.
 */
export const imageProviders=[{id:'imported',name:'Ảnh nhập từ máy',available:true},{id:'comfyui',name:'ComfyUI',available:false,reason:'Chưa tích hợp; không tự khởi động hoặc tải model.'},{id:'hosted-api',name:'API tạo ảnh',available:false,reason:'Chưa tích hợp và chưa được phép dùng dịch vụ trả phí.'}];
export class ImportedImageProvider{
  constructor(store){this.store=store;}
  async resolve(assetId){const asset=this.store.asset(assetId);if(asset?.kind!=='image'||!asset.rights)throw new Error('Cần nhập ảnh và khai báo quyền sử dụng.');return {assetId:asset.id,localSrc:asset.src,rights:asset.rights,provider:'imported'};}
  async generate(){throw new Error('Provider hiện tại chỉ nhận ảnh do người dùng nhập. ComfyUI/API là điểm mở rộng chưa triển khai.');}
}
