import { notificationRepository } from "../repositories/notification.repository";

export const notificationService = {
  async getOverview() {
    // TODO: Implement notification business workflows and connect validated inputs.
    return notificationRepository.getOverview();
  }
};
