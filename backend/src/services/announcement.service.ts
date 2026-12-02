import { announcementRepository } from "../repositories/announcement.repository";

export const announcementService = {
  async getOverview() {
    // TODO: Implement announcement business workflows and connect validated inputs.
    return announcementRepository.getOverview();
  }
};
